"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";

import { updateProductRowAction } from "@/actions/products";
import { ProductRowImagePicker } from "@/components/admin/product-row-image-picker";
import { Button } from "@/components/ui/button";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { TableCell } from "@/components/ui/table";
import { Toggle } from "@/components/ui/toggle";
import { uploadProductImage } from "@/lib/upload-product-image";
import {
  firstZodMessage,
  MAX_PRODUCT_PRICE_CUP,
  parseProductRowForm,
} from "@/lib/validators/admin";
import { SaveIcon, XIcon } from "lucide-react";

interface ProductRowEditorProps {
  product: {
    id: string;
    name: string;
    price: number;
    imageUrl: string | null;
    available: boolean;
    category: { id: string };
  };
  categories: { id: string; name: string }[];
  onCancel: () => void;
  onSaved: () => void;
}

interface ProductOption {
  label: string;
  value: string;
}

interface PhotoDraft {
  file: File;
  previewUrl: string;
  uploadedUrl?: string;
}

function ProductCategoryCombobox({
  formId,
  options,
  defaultValue,
  disabled,
}: {
  formId: string;
  options: ProductOption[];
  defaultValue: string;
  disabled: boolean;
}) {
  return (
    <Combobox
      form={formId}
      name="categoryId"
      items={options}
      defaultValue={
        options.find((option) => option.value === defaultValue) ?? null
      }
      isItemEqualToValue={(item, value) => item.value === value.value}
      disabled={disabled}
      required
    >
      <ComboboxInput
        aria-label="Categoría del producto"
        placeholder="Selecciona una opción"
        disabled={disabled}
        className="h-10 w-full min-w-32 rounded-full bg-background dark:bg-background"
      />
      <ComboboxContent className="w-full min-w-32 rounded-2xl">
        <ComboboxEmpty>No hay opciones que coincidan.</ComboboxEmpty>
        <ComboboxList>
          {(option: ProductOption) => (
            <ComboboxItem
              key={option.value}
              value={option}
              className="rounded-full"
            >
              {option.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  );
}

export function ProductRowEditor({
  product,
  categories,
  onCancel,
  onSaved,
}: ProductRowEditorProps) {
  const formId = useId();
  const nameRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [isAvailable, setIsAvailable] = useState(product.available);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [photoDraft, setPhotoDraft] = useState<PhotoDraft | null>(null);
  const previewUrl = photoDraft?.previewUrl;

  useEffect(() => {
    nameRef.current?.focus();
  }, []);

  useEffect(() => {
    if (previewUrl) {
      return () => URL.revokeObjectURL(previewUrl);
    }
  }, [previewUrl]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSaving) {
      return;
    }

    const formData = new FormData(event.currentTarget);
    setError("");
    setIsSaving(true);

    try {
      if (photoDraft) {
        const parsed = parseProductRowForm(product.id, formData);
        if (!parsed.success) {
          setError(firstZodMessage(parsed.error));
          return;
        }

        let imageUrl = photoDraft.uploadedUrl;
        if (!imageUrl) {
          const upload = await uploadProductImage(photoDraft.file);
          if ("error" in upload) {
            setError(upload.error);
            return;
          }

          imageUrl = upload.imageUrl;
          setPhotoDraft({ ...photoDraft, uploadedUrl: imageUrl });
        }

        formData.set("imageUrl", imageUrl);
      }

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
        <div className="flex min-w-52 items-center gap-3">
          <ProductRowImagePicker
            imageUrl={previewUrl ?? product.imageUrl}
            fileName={photoDraft?.file.name}
            disabled={isSaving}
            onSelect={(file) =>
              setPhotoDraft({ file, previewUrl: URL.createObjectURL(file) })
            }
            onDiscard={() => setPhotoDraft(null)}
          />
          <Input
            ref={nameRef}
            form={formId}
            name="name"
            aria-label="Nombre del producto"
            defaultValue={product.name}
            className="h-10 rounded-full"
            maxLength={100}
            disabled={isSaving}
            required
          />
        </div>
      </TableCell>
      <TableCell>
        <ProductCategoryCombobox
          formId={formId}
          options={categories.map(({ id, name }) => ({
            label: name,
            value: id,
          }))}
          defaultValue={product.category.id}
          disabled={isSaving}
        />
      </TableCell>
      <TableCell>
        <Input
          form={formId}
          name="priceCup"
          type="number"
          inputMode="numeric"
          aria-label="Precio en CUP"
          defaultValue={product.price}
          className="h-10 rounded-full text-right tabular-nums"
          min={0}
          max={MAX_PRODUCT_PRICE_CUP}
          step={1}
          disabled={isSaving}
          required
        />
      </TableCell>
      <TableCell className="text-right">
        <Toggle
          type="button"
          variant="outline"
          aria-label="Disponibilidad: Disponible o Agotado"
          pressed={isAvailable}
          onPressedChange={setIsAvailable}
          disabled={isSaving}
          className="h-10 min-w-28 cursor-pointer rounded-full aria-pressed:border-door-surface aria-pressed:bg-door-surface aria-pressed:text-primary-foreground aria-pressed:hover:bg-door-surface/90 aria-pressed:hover:text-primary-foreground"
        >
          {isAvailable ? "Disponible" : "Agotado"}
        </Toggle>
      </TableCell>
      <TableCell>
        <form
          id={formId}
          aria-label={`Editar ${product.name}`}
          aria-busy={isSaving}
          onSubmit={handleSubmit}
          className="flex flex-col items-end gap-2"
        >
          <input type="hidden" name="available" value={String(isAvailable)} />
          <div className="flex w-full items-center justify-end gap-2">
            <Button
              type="submit"
              variant="ghost"
              size="icon"
              disabled={isSaving}
            >
              <SaveIcon className="size-5" />
              {isSaving ? <Spinner /> : null}
              {/* {isSaving ? <Spinner data-icon="inline-start" /> : null}
              {isSaving
                ? photoDraft && !photoDraft.uploadedUrl
                  ? "Subiendo foto…"
                  : "Guardando…"
                : "Guardar"} */}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={isSaving}
              onClick={onCancel}
            >
              <XIcon className="size-5" />
            </Button>
          </div>
          {error ? (
            <p
              role="alert"
              className="max-w-44 text-right text-sm whitespace-normal text-destructive"
            >
              {error}
            </p>
          ) : null}
        </form>
      </TableCell>
    </>
  );
}
