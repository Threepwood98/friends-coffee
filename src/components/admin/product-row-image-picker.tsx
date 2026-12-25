"use client";

import Image from "next/image";
import { useId, useState } from "react";

import { ProductThumbnail } from "@/components/admin/product-thumbnail";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { validateImageUploadFile } from "@/lib/image-upload-policy";

interface ProductRowImagePickerProps {
  imageUrl: string | null;
  fileName?: string;
  disabled: boolean;
  onSelect: (file: File) => void;
  onDiscard: () => void;
}

export function ProductRowImagePicker({
  imageUrl,
  fileName,
  disabled,
  onSelect,
  onDiscard,
}: ProductRowImagePickerProps) {
  const inputId = useId();
  const [error, setError] = useState<string | null>(null);
  const title = imageUrl
    ? "Cambiar foto del producto"
    : "Subir foto del producto";

  return (
    <Dialog
      onOpenChange={(open) => {
        if (!open) setError(null);
      }}
    >
      <DialogTrigger
        render={
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="shrink-0 overflow-hidden p-0"
            aria-label={title}
            disabled={disabled}
          />
        }
      >
        <ProductThumbnail src={imageUrl} />
      </DialogTrigger>
      <DialogContent>
        <DialogHeader className="pr-12">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>
            La foto nueva se subirá cuando guardes la fila.
          </DialogDescription>
        </DialogHeader>
        {imageUrl ? (
          <div className="relative aspect-4/3 overflow-hidden rounded-lg bg-muted">
            <Image
              src={imageUrl}
              alt="Vista previa de la foto del producto"
              fill
              sizes="(min-width: 640px) 352px, calc(100vw - 64px)"
              unoptimized={imageUrl.startsWith("blob:")}
              className="object-contain"
            />
          </div>
        ) : null}
        <Field data-invalid={Boolean(error)} className="min-w-0">
          <FieldLabel htmlFor={inputId}>Elegir foto</FieldLabel>
          <Input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            aria-invalid={Boolean(error)}
            aria-describedby={`${inputId}-help`}
            onChange={(event) => {
              const file = event.currentTarget.files?.[0];
              if (!file) {
                return;
              }

              const validationError = validateImageUploadFile(file);
              setError(validationError);
              if (validationError) {
                event.currentTarget.value = "";
                return;
              }

              onSelect(file);
            }}
          />
          <FieldDescription id={`${inputId}-help`} className="wrap-break-word">
            {fileName ? `Foto seleccionada: ${fileName} · ` : ""}
            JPG, PNG o WebP · máximo 3 MB
          </FieldDescription>
          {error ? <FieldError>{error}</FieldError> : null}
        </Field>
        <DialogFooter>
          {fileName ? (
            <DialogClose
              render={<Button type="button" variant="outline" />}
              onClick={onDiscard}
            >
              Descartar
            </DialogClose>
          ) : null}
          <DialogClose render={<Button type="button" />}>Atrás</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
