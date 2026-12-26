import type { Metadata } from "next";
import { Plus } from "lucide-react";

import { LinkButton } from "@/components/admin/link-button";
import { ProductsTable } from "@/components/admin/products-table";
import { FlashToast } from "@/components/layout/flash-toast";
import { requireAdmin } from "@/lib/auth";
import { getPrisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Productos",
  description: "Gestión de los productos de la carta.",
};

export default async function AdminProductsPage({
  searchParams,
}: PageProps<"/admin/productos">) {
  await requireAdmin();
  const { saved } = await searchParams;
  const prisma = await getPrisma();
  const [products, categories] = await Promise.all([
    prisma.product.findMany({
      orderBy: [{ createdAt: "asc" }, { id: "asc" }],
      select: {
        id: true,
        slug: true,
        name: true,
        available: true,
        price: true,
        imageUrl: true,
        category: { select: { id: true, name: true } },
      },
    }),
    prisma.category.findMany({
      orderBy: [{ position: "asc" }, { name: "asc" }],
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="flex flex-col gap-6 sm:gap-8">
      <div className="flex flex-wrap items-start justify-between gap-4 sm:items-end">
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium tracking-widest text-muted-foreground uppercase">
            Carta
          </p>
          <h1 className="text-balance break-words text-2xl font-semibold tracking-tight sm:text-3xl">
            Productos
          </h1>
          <p className="max-w-2xl text-muted-foreground">
            {products.length}{" "}
            {products.length === 1
              ? "producto en la carta"
              : "productos en la carta"}
            .
          </p>
        </div>
        <LinkButton
          href="/admin/productos/nuevo"
          variant="highlight"
          className="w-full sm:w-auto"
        >
          <Plus data-icon="inline-start" aria-hidden />
          Nuevo producto
        </LinkButton>
      </div>

      {saved === "created" || saved === "updated" ? (
        <FlashToast
          queryKey="saved"
          queryValue={saved}
          title={
            saved === "created"
              ? "Producto creado."
              : "Cambios del producto guardados."
          }
        />
      ) : null}

      <ProductsTable products={products} categories={categories} />
    </div>
  );
}
