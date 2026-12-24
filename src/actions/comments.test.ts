import { beforeEach, describe, expect, it, vi } from "vitest";

import { deleteCommentAction, moderateCommentAction } from "@/actions/comments";

const { requireUser, requireAdmin, getPrisma, deleteProductComment } =
  vi.hoisted(() => ({
    requireUser: vi.fn(),
    requireAdmin: vi.fn(),
    getPrisma: vi.fn(),
    deleteProductComment: vi.fn(),
  }));

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/auth", () => ({ requireUser, requireAdmin }));
vi.mock("@/lib/prisma", () => ({ getPrisma }));
vi.mock("@/lib/comments", () => ({
  deleteProductComment,
  getCommentProductSlug: vi.fn().mockResolvedValue("cafe"),
}));

const prisma = {};
const admin = { id: "admin-1", role: "ADMIN" };

beforeEach(() => {
  vi.resetAllMocks();
  getPrisma.mockResolvedValue(prisma);
  deleteProductComment.mockResolvedValue(true);
});

describe("comment deletion permissions", () => {
  it("keeps the public action owner-only even for admins", async () => {
    requireUser.mockResolvedValue(admin);

    await deleteCommentAction("comment-1");

    expect(deleteProductComment).toHaveBeenCalledWith(prisma, {
      commentId: "comment-1",
      actorId: admin.id,
      actorRole: "USER",
    });
  });

  it("rejects a non-admin moderation request before accessing the database", async () => {
    const denied = new Error("Access denied");
    requireAdmin.mockRejectedValue(denied);

    await expect(moderateCommentAction("comment-1")).rejects.toThrow(denied);

    expect(getPrisma).not.toHaveBeenCalled();
  });

  it("uses admin permissions only after the moderation action authorizes the admin", async () => {
    requireAdmin.mockResolvedValue(admin);

    await moderateCommentAction("comment-1");

    expect(requireAdmin).toHaveBeenCalledOnce();
    expect(deleteProductComment).toHaveBeenCalledWith(prisma, {
      commentId: "comment-1",
      actorId: admin.id,
      actorRole: "ADMIN",
    });
  });
});
