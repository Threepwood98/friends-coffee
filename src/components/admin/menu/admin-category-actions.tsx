"use client";

import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";

import { useAdminMenu } from "./admin-menu-provider";

interface AdminCategoryActionsProps {
  categoryId: string;
  categoryName: string;
}

export function AdminCategoryActions({
  categoryId,
  categoryName,
}: AdminCategoryActionsProps) {
  const {
    isAdmin,
    selectionMode,
    selectedCategories,
    toggleItem,
    requestDelete,
  } = useAdminMenu();

  if (!isAdmin) {
    return null;
  }

  if (selectionMode) {
    return (
      <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border-2 border-peephole bg-card px-3 text-sm font-medium text-coffee">
        <input
          type="checkbox"
          checked={selectedCategories.has(categoryId)}
          onChange={() => toggleItem("category", categoryId)}
          className="size-5 accent-primary"
        />
        Seleccionar
        <span className="sr-only"> {categoryName}</span>
      </label>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <Link
        href={`/admin/categorias/${categoryId}/editar`}
        aria-label={`Editar ${categoryName}`}
        title="Editar categoría"
        className="inline-flex size-11 items-center justify-center rounded-full text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Pencil className="size-5" aria-hidden />
      </Link>
      <button
        type="button"
        onClick={() =>
          requestDelete({
            type: "category",
            id: categoryId,
            name: categoryName,
          })
        }
        aria-label={`Eliminar ${categoryName}`}
        title="Eliminar categoría"
        className="inline-flex size-11 items-center justify-center rounded-full text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Trash2 className="size-5" aria-hidden />
      </button>
    </div>
  );
}
