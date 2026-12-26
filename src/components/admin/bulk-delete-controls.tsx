"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { MAX_BULK_DELETE_ITEMS } from "@/lib/validators/admin";

interface BulkDeleteControlsProps {
  selectedIds: string[];
  hiddenCount: number;
  isConfirming: boolean;
  onConfirmingChange: (confirming: boolean) => void;
  deleteAction: (
    ids: string[],
  ) => Promise<{ message: string; deletedIds: string[] }>;
  onDeleted: (ids: string[], complete: boolean) => void;
}

function deletedMessage(count: number) {
  return count === 1
    ? "Se borró 1 elemento."
    : `Se borraron ${count} elementos.`;
}

export function BulkDeleteControls({
  selectedIds,
  hiddenCount,
  isConfirming,
  onConfirmingChange,
  deleteAction,
  onDeleted,
}: BulkDeleteControlsProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");
  const [deletedCount, setDeletedCount] = useState(0);
  const count = selectedIds.length;
  const exceedsLimit = count > MAX_BULK_DELETE_ITEMS;

  async function handleDelete() {
    setError("");
    setDeletedCount(0);

    if (!isConfirming) {
      onConfirmingChange(true);
      return;
    }

    setIsDeleting(true);
    try {
      const request = deleteAction(selectedIds).then(
        ({ message, deletedIds }) => {
          onDeleted(deletedIds, !message);
          if (deletedIds.length > 0 || !message) router.refresh();

          if (message) {
            setError(message);
            setDeletedCount(deletedIds.length);
            throw new Error("Bulk deletion did not complete.");
          }

          return deletedIds.length;
        },
      );

      await toast.promise(request, {
        loading: {
          title:
            count === 1
              ? "Borrando 1 elemento…"
              : `Borrando ${count} elementos…`,
        },
        success: (deleted) => ({
          title: deleted
            ? deletedMessage(deleted)
            : "Los elementos ya no estaban en el listado.",
        }),
        error: { title: "El borrado no se completó." },
      });
    } catch {
      setError((current) => current || "No hemos podido completar el borrado.");
    } finally {
      setIsDeleting(false);
      onConfirmingChange(false);
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-xl border bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {count === 1
            ? "1 elemento seleccionado"
            : `${count} elementos seleccionados`}
          {hiddenCount > 0 ? ` · ${hiddenCount} fuera del filtro` : ""}
        </p>
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="destructive"
            disabled={!count || exceedsLimit || isDeleting}
            onClick={() => void handleDelete()}
          >
            {isDeleting
              ? "Borrando…"
              : isConfirming
                ? "Sí, borrar selección"
                : "Borrar seleccionados"}
          </Button>
          {isConfirming ? (
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => onConfirmingChange(false)}
            >
              Cancelar
            </Button>
          ) : null}
        </div>
      </div>
      {isConfirming ? (
        <p role="status" className="text-sm">
          ¿Borrar de forma permanente toda la selección?
        </p>
      ) : null}
      {exceedsLimit ? (
        <p role="alert" className="text-sm text-destructive">
          Puedes borrar como máximo {MAX_BULK_DELETE_ITEMS} elementos a la vez.
        </p>
      ) : null}
      {deletedCount > 0 ? (
        <p role="status" className="text-sm">
          {deletedMessage(deletedCount)}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
