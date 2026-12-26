"use client";

import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { toast } from "@/components/ui/toast";

interface CatalogDeleteDialogProps {
  itemLabel: string;
  successMessage: string;
  onConfirmAction: () => Promise<{ message: string }>;
}

export function CatalogDeleteDialog({
  itemLabel,
  successMessage,
  onConfirmAction,
}: CatalogDeleteDialogProps) {
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState("");
  const cancelRef = useRef<HTMLButtonElement>(null);
  const deletedRef = useRef(false);
  const router = useRouter();

  async function confirm() {
    setIsDeleting(true);
    setError("");

    try {
      const { message } = await onConfirmAction();
      if (message) {
        setError(message);
        return;
      }

      deletedRef.current = true;
      setOpen(false);
      toast.add({ title: successMessage, type: "success" });
      router.refresh();
    } catch {
      setError("No hemos podido completar el borrado.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen, event) => {
        if (isDeleting) {
          event.cancel();
          return;
        }

        if (nextOpen) {
          setError("");
          deletedRef.current = false;
        }
        setOpen(nextOpen);
      }}
    >
      <AlertDialogTrigger
        render={
          <Button
            type="button"
            variant="destructive"
            size="icon"
            aria-label={`Borrar ${itemLabel}`}
          />
        }
      >
        <Trash2 aria-hidden />
      </AlertDialogTrigger>
      <AlertDialogContent
        initialFocus={cancelRef}
        finalFocus={() =>
          deletedRef.current
            ? (document.getElementById("admin-content") ?? true)
            : true
        }
      >
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar borrado</AlertDialogTitle>
          <AlertDialogDescription>
            ¿Quieres borrar «{itemLabel}»? Esta acción no se puede deshacer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {error ? (
          <p role="alert" className="text-sm wrap-break-word text-destructive">
            {error}
          </p>
        ) : null}
        <AlertDialogFooter>
          <AlertDialogCancel ref={cancelRef} disabled={isDeleting}>
            Cancelar
          </AlertDialogCancel>
          <Button
            type="button"
            variant="destructive"
            aria-busy={isDeleting}
            disabled={isDeleting}
            onClick={() => void confirm()}
          >
            {isDeleting ? <Spinner data-icon="inline-start" /> : null}
            {isDeleting ? "Borrando…" : "Sí, borrar"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
