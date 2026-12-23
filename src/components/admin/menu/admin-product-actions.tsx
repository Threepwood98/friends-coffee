"use client";

import Link from "next/link";
import { Pencil, Trash2 } from "lucide-react";

import { useAdminMenu } from "./admin-menu-provider";

interface AdminProductActionsProps {
  productId: string;
  productName: string;
}

export function AdminProductActions({
  productId,
  productName,
}: AdminProductActionsProps) {
  const {
    isAdmin,
    selectionMode,
    selectedProducts,
    toggleItem,
    requestDelete,
  } = useAdminMenu();

  if (!isAdmin) {
    return null;
  }

  if (selectionMode) {
    return (
      <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-card px-3 text-sm font-medium text-coffee">
        <input
          type="checkbox"
          checked={selectedProducts.has(productId)}
          onChange={() => toggleItem("product", productId)}
          className="size-5 accent-primary"
        />
        Seleccionar
        <span className="sr-only"> {productName}</span>
      </label>
    );
  }

  return (
    <div className="flex items-center gap-1">
      <Link
        href={`/admin/productos/${productId}/editar`}
        aria-label={`Editar ${productName}`}
        title="Editar producto"
        className="inline-flex size-11 items-center justify-center rounded-full text-primary transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Pencil className="size-5" aria-hidden />
      </Link>
      <button
        type="button"
        onClick={() =>
          requestDelete({
            type: "product",
            id: productId,
            name: productName,
          })
        }
        aria-label={`Eliminar ${productName}`}
        title="Eliminar producto"
        className="inline-flex size-11 items-center justify-center rounded-full text-destructive transition-colors hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Trash2 className="size-5" aria-hidden />
      </button>
    </div>
  );
}
