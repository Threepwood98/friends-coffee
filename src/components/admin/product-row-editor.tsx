"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { updateProductRowAction } from "@/actions/products";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { TableCell } from "@/components/ui/table";
import { MAX_PRODUCT_PRICE_CUP } from "@/lib/validators/admin";

interface ProductRowEditorProps {
  product: {
    id: string;
    name: string;
    price: number;
    available: boolean;
    category: { id: string };
  };
  categories: { id: string; name: string }[];
  onCancel: () => void;
  onSaved: () => void;
}

const selectClassName =
  "h-12 w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-50";

export function ProductRowEditor({
  product,
  categories,
  onCancel,
  onSaved,
}: ProductRowEditorProps) {
  const formId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    setError("");
    setIsSaving(true);

    try {
      const result = await updateProductRowAction(product.id, formData);
      if (result.message) {
        setError(result.message);
        return;
      }

      router.refresh();
      onSaved();
    } catch {
      setError("No hemos podido guardar los cambios. Inténtalo de nuevo.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <TableCell>
        <Input
          ref={nameRef}
          form={formId}
          name="name"
          aria-label="Nombre del producto"
          defaultValue={product.name}
          className="min-w-40"
          maxLength={100}
          disabled={isSaving}
          required
        />
      </TableCell>
      <TableCell>
        <select
          form={formId}
          name="categoryId"
          aria-label="Categoría del producto"
          defaultValue={product.category.id}
          className={selectClassName}
          disabled={isSaving}
          required
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </TableCell>
      <TableCell>
        <Input
          form={formId}
          name="priceCup"
          type="number"
          inputMode="numeric"
          aria-label="Precio en CUP"
          defaultValue={product.price}
          className="min-w-28 tabular-nums"
          min={0}
          max={MAX_PRODUCT_PRICE_CUP}
          step={1}
          disabled={isSaving}
          required
        />
      </TableCell>
      <TableCell>
        <select
          form={formId}
          name="available"
          aria-label="Disponibilidad del producto"
          defaultValue={String(product.available)}
          className={selectClassName}
          disabled={isSaving}
        >
          <option value="true">Disponible</option>
          <option value="false">Agotado</option>
        </select>
      </TableCell>
      <TableCell>
        <form
          id={formId}
          aria-label={`Editar ${product.name}`}
          aria-busy={isSaving}
          onSubmit={handleSubmit}
          className="flex flex-col items-end gap-2"
        >
          <div className="flex items-center gap-2">
            <Button type="submit" variant="highlight" disabled={isSaving}>
              {isSaving ? <Spinner data-icon="inline-start" /> : null}
              {isSaving ? "Guardando…" : "Guardar"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={isSaving}
              onClick={onCancel}
            >
              Cancelar
            </Button>
          </div>
          {error ? (
            <p
              role="alert"
              className="max-w-44 text-sm whitespace-normal text-destructive"
            >
              {error}
            </p>
          ) : null}
        </form>
      </TableCell>
    </>
  );
}
