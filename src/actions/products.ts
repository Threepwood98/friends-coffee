"use server";

import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";

import { requireAdmin } from "@/lib/auth";
import {
  createProductImageUploadSignature,
  destroyCloudinaryImage,
  getProductImagePublicId,
  isCloudinaryConfigured,
  type ProductImageUploadSignature,
} from "@/lib/cloudinary";
import { getPrisma } from "@/lib/prisma";
import { revalidateCatalog } from "@/lib/revalidate-catalog";
import {
  bulkDeleteSchema,
  firstZodMessage,
  parseProductRowForm,
  productFormSchema,
  slugify,
  type ProductFormInput,
} from "@/lib/validators/admin";

export interface ProductFormActionState {
  message: string;
}

export interface UploadSignatureActionState {
  signature?: ProductImageUploadSignature;
  error?: string;
}

function readProductForm(formData: FormData): unknown {
  return {
    name: formData.get("name"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    priceCup: formData.get("priceCup"),
    categoryId: formData.get("categoryId"),
    available: formData.get("available"),
    imageUrl: formData.get("imageUrl"),
  };
}

function resolveProductSlug(input: ProductFormInput): string {
  const trimmedSlug = input.slug.trim();

  return trimmedSlug !== "" ? trimmedSlug : slugify(input.name);
}

export async function deleteProductAction(
  productId: string,
): Promise<{ message: string }> {
  await requireAdmin();
  const prisma = await getPrisma();
  const product = await prisma.product.findUnique({
    where: { id: productId },
    select: { imageUrl: true },
  });

  if (!product) {
    return { message: "El producto ya no existe." };
  }

  await prisma.product.delete({ where: { id: productId } });

  const publicId = product.imageUrl
    ? getProductImagePublicId(product.imageUrl)
    : null;

  if (publicId) {
    await destroyCloudinaryImage(publicId);
  }

  revalidateCatalog();

  return { message: "" };
}

export async function deleteProductsAction(
  productIds: string[],
): Promise<{ message: string; deletedIds: string[] }> {
  await requireAdmin();

  const parsed = bulkDeleteSchema.safeParse(productIds);

  if (!parsed.success) {
    return { message: firstZodMessage(parsed.error), deletedIds: [] };
  }

  const prisma = await getPrisma();
  const products = await prisma.product.findMany({
    where: { id: { in: parsed.data } },
    select: { id: true, imageUrl: true },
  });

  if (products.length === 0) {
    return { message: "", deletedIds: [] };
  }

  try {
    await prisma.product.deleteMany({
      where: { id: { in: products.map((product) => product.id) } },
    });
  } catch (error) {
    console.error("Product bulk deletion failed.", error);
    return {
      message: "No hemos podido eliminar los productos seleccionados.",
      deletedIds: [],
    };
  }

  await Promise.all(
    products.map((product) => {
      const publicId = product.imageUrl
        ? getProductImagePublicId(product.imageUrl)
        : null;

      return publicId ? destroyCloudinaryImage(publicId) : Promise.resolve();
    }),
  );

  revalidateCatalog();

  return {
    message: "",
    deletedIds: products.map((product) => product.id),
  };
}

export async function createProductAction(
  _previousState: ProductFormActionState,
  formData: FormData,
): Promise<ProductFormActionState> {
  await requireAdmin();

  const parsed = productFormSchema.safeParse(readProductForm(formData));

  if (!parsed.success) {
    return { message: firstZodMessage(parsed.error) };
  }

  const input = parsed.data;
  const slug = resolveProductSlug(input);
  const prisma = await getPrisma();

  try {
    await prisma.product.create({
      data: {
        slug,
        name: input.name,
        description: input.description,
        price: input.priceCup,
        categoryId: input.categoryId,
        available: input.available,
        imageUrl: input.imageUrl?.trim() || null,
      },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { message: "Ya existe un producto con ese slug." };
    }

    if (isForeignKeyError(error)) {
      return { message: "La categoría elegida ya no existe." };
    }

    console.error("Product creation failed.", error);
    return { message: "No hemos podido crear el producto." };
  }

  revalidateCatalog();
  redirect("/admin/productos?saved=created");
}

export async function updateProductAction(
  productId: string,
  _previousState: ProductFormActionState,
  formData: FormData,
): Promise<ProductFormActionState> {
  await requireAdmin();

  const parsed = productFormSchema.safeParse(readProductForm(formData));

  if (!parsed.success) {
    return { message: firstZodMessage(parsed.error) };
  }

  const input = parsed.data;
  const slug = resolveProductSlug(input);
  const prisma = await getPrisma();
  const current = await prisma.product.findUnique({
    where: { id: productId },
    select: { slug: true, imageUrl: true },
  });

  if (!current) {
    return { message: "El producto ya no existe." };
  }

  const nextImageUrl = input.imageUrl?.trim() || null;

  try {
    await prisma.$transaction(async (transaction) => {
      if (slug !== current.slug) {
        await transaction.productSlugRedirect.upsert({
          where: { slug: current.slug },
          update: {},
          create: { slug: current.slug, productId },
        });
      }

      await transaction.product.update({
        where: { id: productId },
        data: {
          slug,
          name: input.name,
          description: input.description,
          price: input.priceCup,
          categoryId: input.categoryId,
          available: input.available,
          imageUrl: nextImageUrl,
        },
      });
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { message: "Ya existe un producto con ese slug." };
    }

    if (isForeignKeyError(error)) {
      return { message: "La categoría elegida ya no existe." };
    }

    console.error("Product update failed.", error);
    return { message: "No hemos podido actualizar el producto." };
  }

  if (current.imageUrl && current.imageUrl !== nextImageUrl) {
    const publicId = getProductImagePublicId(current.imageUrl);

    if (publicId) {
      await destroyCloudinaryImage(publicId);
    }
  }

  revalidateCatalog();

  redirect("/admin/productos?saved=updated");
}

export async function getProductUploadSignatureAction(): Promise<UploadSignatureActionState> {
  await requireAdmin();

  if (!isCloudinaryConfigured) {
    return {
      error: "La subida de imágenes no está configurada en este entorno.",
    };
  }

  return { signature: createProductImageUploadSignature() };
}

export async function updateProductRowAction(
  productId: string,
  formData: FormData,
): Promise<ProductFormActionState> {
  await requireAdmin();

  const parsed = parseProductRowForm(productId, formData);

  if (!parsed.success) {
    return { message: firstZodMessage(parsed.error) };
  }

  const { id, name, priceCup, categoryId, available, imageUrl } = parsed.data;
  if (imageUrl && !getProductImagePublicId(imageUrl)) {
    return { message: "La imagen no pertenece a la carpeta de productos." };
  }

  const prisma = await getPrisma();

  try {
    await prisma.product.update({
      where: { id },
      data: {
        name,
        price: priceCup,
        categoryId,
        available,
        ...(imageUrl ? { imageUrl } : {}),
      },
      select: { id: true },
    });
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return { message: "El producto ya no existe." };
    }

    if (isForeignKeyError(error)) {
      return { message: "La categoría elegida ya no existe." };
    }

    console.error("Product row update failed.", error);
    return { message: "No hemos podido actualizar el producto." };
  }

  revalidateCatalog();

  return { message: "" };
}

function isUniqueConstraintError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2002"
  );
}

function isForeignKeyError(error: unknown): boolean {
  return (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2003"
  );
}
