"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";

import { requireAdmin, requireUser } from "@/lib/auth";
import {
  createProductComment,
  deleteProductComment,
  getCommentProductSlug,
} from "@/lib/comments";
import { getPrisma } from "@/lib/prisma";
import { consumeCommentRateLimit } from "@/lib/rate-limit";
import type { ProductCommentDto } from "@/lib/interaction-types";
import { commentTextSchema } from "@/lib/validators/interactions";

export interface CreateCommentActionState {
  message: string;
  comment?: ProductCommentDto;
}

export async function createCommentAction(
  productId: string,
  text: string,
): Promise<CreateCommentActionState> {
  const user = await requireUser();
  const parsed = commentTextSchema.safeParse(text);

  if (!parsed.success) {
    return {
      message:
        parsed.error.issues[0]?.message ??
        "El comentario debe tener entre 1 y 500 caracteres.",
    };
  }

  const requestHeaders = await headers();
  const rateLimit = consumeCommentRateLimit(requestHeaders, user.email);

  if (!rateLimit.allowed) {
    return {
      message:
        "Has comentado demasiado rápido. Espera antes de volver a intentarlo.",
    };
  }

  const prisma = await getPrisma();
  let comment: ProductCommentDto | undefined;

  try {
    comment = await createProductComment(prisma, {
      userId: user.id,
      productId,
      text: parsed.data,
    });
  } catch (error) {
    console.error("Comment creation failed.", error);
    return { message: "No hemos podido publicar tu comentario." };
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { slug: true },
  });

  if (product) {
    revalidatePath(`/menu/${product.slug}`);
    revalidatePath("/menu");
  }

  return { message: "", comment };
}

export interface DeleteCommentActionState {
  message: string;
}

export async function deleteCommentAction(
  commentId: string,
): Promise<DeleteCommentActionState> {
  const user = await requireUser();
  return deleteComment(commentId, user.id, "USER");
}

export async function moderateCommentAction(
  commentId: string,
): Promise<DeleteCommentActionState> {
  const admin = await requireAdmin();
  return deleteComment(commentId, admin.id, "ADMIN");
}

async function deleteComment(
  commentId: string,
  actorId: string,
  actorRole: "USER" | "ADMIN",
): Promise<DeleteCommentActionState> {
  const prisma = await getPrisma();
  const commentSlug = await getCommentProductSlug(prisma, commentId);

  try {
    const deleted = await deleteProductComment(prisma, {
      commentId,
      actorId,
      actorRole,
    });

    if (!deleted) {
      return { message: "El comentario ya no existe." };
    }
  } catch (error) {
    console.error("Comment deletion failed.", error);
    return { message: "No hemos podido borrar el comentario." };
  }

  if (commentSlug) {
    revalidatePath(`/menu/${commentSlug}`);
    revalidatePath("/menu");
  }

  return { message: "" };
}
