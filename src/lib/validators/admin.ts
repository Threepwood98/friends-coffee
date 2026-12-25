import { z } from "zod";

export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const slugInputSchema = z.string().trim().max(120);

export const productFormSchema = z.object({
  name: z.string().trim().min(1, "Escribe un nombre.").max(100),
  slug: slugInputSchema,
  description: z
    .string()
    .trim()
    .min(1, "Escribe una descripción.")
    .max(1000, "La descripción no puede superar los 1000 caracteres."),
  priceCup: z.coerce.number().int().min(0),
  categoryId: z.string().trim().min(1, "Elige una categoría."),
  available: z.preprocess(
    (value) =>
      value === "on" || value === "true" || value === "1" || value === true,
    z.boolean(),
  ),
  imageUrl: z.string().trim().max(500).optional(),
});

export type ProductFormInput = z.infer<typeof productFormSchema>;

export const MAX_PRODUCT_PRICE_CUP = 2_147_483_647;

export const productRowEditSchema = productFormSchema
  .pick({ name: true, priceCup: true, categoryId: true, available: true })
  .extend({
    id: z.string().trim().min(1, "El producto no es válido.").max(120),
    priceCup: z.preprocess(
      (value) =>
        typeof value === "string" && value.trim() !== "" ? value : undefined,
      z.coerce
        .number({ error: "Escribe un precio válido en CUP." })
        .int("El precio en CUP debe ser un número entero.")
        .min(0, "El precio no puede ser negativo.")
        .max(MAX_PRODUCT_PRICE_CUP, "El precio es demasiado alto."),
    ),
    available: z
      .enum(["true", "false"], { error: "Elige un estado para el producto." })
      .transform((value) => value === "true"),
    imageUrl: z
      .url({
        protocol: /^https$/,
        hostname: /^res\.cloudinary\.com$/,
        error: "La URL de la imagen no es válida.",
      })
      .max(500)
      .regex(
        /^[^?#]+\.(?:jpe?g|png|webp)$/i,
        "Solo se permiten imágenes JPG, PNG o WebP.",
      )
      .optional(),
  });

export function parseProductRowForm(productId: string, formData: FormData) {
  return productRowEditSchema.safeParse({
    id: productId,
    name: formData.get("name"),
    priceCup: formData.get("priceCup"),
    categoryId: formData.get("categoryId"),
    available: formData.get("available"),
    imageUrl: formData.get("imageUrl") ?? undefined,
  });
}

export const categoryFormSchema = z.object({
  name: z.string().trim().min(1, "Escribe un nombre.").max(50),
  slug: slugInputSchema,
  position: z.coerce
    .number()
    .int()
    .min(0, "La posición no puede ser negativa."),
});

export type CategoryFormInput = z.infer<typeof categoryFormSchema>;

export const MAX_BULK_DELETE_ITEMS = 50;

export const bulkDeleteSchema = z
  .array(z.string().trim().min(1))
  .min(1, "Selecciona al menos un elemento.")
  .max(
    MAX_BULK_DELETE_ITEMS,
    `Puedes borrar como máximo ${MAX_BULK_DELETE_ITEMS} elementos a la vez.`,
  );

export function firstZodMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Revisa los datos del formulario.";
}
