"use client";

import { LoaderCircle, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import {
  deleteCategoriesAction,
  deleteCategoryAction,
} from "@/actions/categories";
import { deleteProductAction, deleteProductsAction } from "@/actions/products";
import { Button } from "@/components/ui/button";

import { useAdminMenu } from "./admin-menu-provider";

export function AdminSelectionBar() {
  const { isAdmin, selectionMode, pendingDelete } = useAdminMenu();

  if (!isAdmin) {
    return null;
  }

  if (!selectionMode && !pendingDelete) {
    return null;
  }

  const targetKey = pendingDelete
    ? `${pendingDelete.type}:${pendingDelete.id}`
    : "bulk";

  return <AdminSelectionBarContent key={`${targetKey}:${selectionMode}`} />;
}

function AdminSelectionBarContent() {
  const {
    selectedCount,
    selectedProducts,
    selectedCategories,
    pendingDelete,
    exitSelectionMode,
    cancelDelete,
    deselect,
  } = useAdminMenu();
  const [isConfirming, setIsConfirming] = useState(pendingDelete != null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (pendingDelete) {
      barRef.current?.focus();
    }
  }, [pendingDelete]);

  const targetLabel = pendingDelete
    ? `«${pendingDelete.name}»`
    : `${selectedCount} ${selectedCount === 1 ? "elemento" : "elementos"}`;

  async function confirmDelete() {
    setIsDeleting(true);
    setError(null);

    try {
      if (pendingDelete) {
        const result =
          pendingDelete.type === "product"
            ? await deleteProductAction(pendingDelete.id)
            : await deleteCategoryAction(pendingDelete.id);

        if (result.message) {
          setError(result.message);
          setIsConfirming(false);
          return;
        }

        cancelDelete();
      } else {
        const messages: string[] = [];

        if (selectedProducts.size > 0) {
          const result = await deleteProductsAction([...selectedProducts]);
          deselect("product", result.deletedIds);

          if (result.message) {
            messages.push(result.message);
          }
        }

        if (selectedCategories.size > 0) {
          const result = await deleteCategoriesAction([...selectedCategories]);
          deselect("category", result.deletedIds);

          if (result.message) {
            messages.push(result.message);
          }
        }

        if (messages.length > 0) {
          setError(messages.join(" "));
        } else {
          exitSelectionMode();
        }
      }

      router.refresh();
      document.getElementById("menu-content")?.focus({ preventScroll: true });
    } catch {
      setError("No hemos podido completar el borrado.");
    } finally {
      setIsDeleting(false);
      setIsConfirming(false);
    }
  }

  function handleCancel() {
    if (pendingDelete) {
      cancelDelete();
      return;
    }

    exitSelectionMode();
  }

  return (
    <div
      ref={barRef}
      role="region"
      aria-label="Acciones de administración"
      tabIndex={-1}
      className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-peephole bg-card/95 px-4 pt-3 pb-[calc(env(safe-area-inset-bottom)+0.75rem)] shadow-[0_-8px_30px_rgba(0,0,0,0.12)] backdrop-blur focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium text-coffee">
            {pendingDelete ? "Confirmar borrado" : "Selección múltiple"}
          </p>
          <p className="truncate text-sm text-muted-foreground">
            {isConfirming
              ? `¿Seguro que quieres borrar ${targetLabel}?`
              : pendingDelete
                ? `Vas a borrar ${targetLabel}.`
                : selectedCount > 0
                  ? `${targetLabel} seleccionados.`
                  : "Marca productos o categorías para borrarlos."}
          </p>
          {error ? (
            <p role="alert" className="text-sm break-words text-destructive">
              {error}
            </p>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isConfirming ? (
            <>
              <Button
                type="button"
                variant="destructive"
                className="min-h-11"
                onClick={() => {
                  void confirmDelete();
                }}
                disabled={isDeleting || (!pendingDelete && selectedCount === 0)}
              >
                {isDeleting ? (
                  <LoaderCircle
                    data-icon="inline-start"
                    className="motion-safe:animate-spin"
                    aria-hidden
                  />
                ) : (
                  <Trash2 data-icon="inline-start" aria-hidden />
                )}
                {isDeleting ? "Borrando…" : "Sí, borrar"}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={() => {
                  if (pendingDelete) {
                    handleCancel();
                    return;
                  }

                  setIsConfirming(false);
                }}
                disabled={isDeleting}
              >
                {pendingDelete ? "Cancelar" : "Volver"}
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="destructive"
                className="min-h-11"
                onClick={() => setIsConfirming(true)}
                disabled={!pendingDelete && selectedCount === 0}
              >
                <Trash2 data-icon="inline-start" aria-hidden />
                {pendingDelete
                  ? "Borrar"
                  : `Borrar seleccionados (${selectedCount})`}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                onClick={handleCancel}
                disabled={isDeleting}
              >
                <X data-icon="inline-start" aria-hidden />
                Cancelar
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
