"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { deleteProductAction, deleteProductsAction } from "@/actions/products";
import {
  AdminDataTable,
  type AdminTableFeatures,
} from "@/components/admin/admin-data-table";
import { CatalogRowActions } from "@/components/admin/catalog-row-actions";
import { ProductThumbnail } from "@/components/admin/product-thumbnail";
import { Badge } from "@/components/ui/badge";
import { formatPrice } from "@/lib/format";

interface ProductRow {
  id: string;
  name: string;
  slug: string;
  price: number;
  available: boolean;
  imageUrl: string | null;
  category: { id: string; name: string };
}

const productColumns: ColumnDef<AdminTableFeatures, ProductRow>[] = [
  {
    accessorKey: "name",
    header: "Producto",
    sortFn: "text",
    filterFn: "includesString",
    cell: ({ row }) => (
      <div className="flex min-w-40 max-w-80 items-center gap-3 font-medium whitespace-normal">
        <ProductThumbnail src={row.original.imageUrl} />
        <span className="wrap-break-word">{row.original.name}</span>
      </div>
    ),
  },
  {
    id: "category",
    accessorFn: (product) => product.category.id,
    header: "Categoría",
    filterFn: "equalsString",
    enableSorting: false,
    cell: ({ row }) => (
      <span className="block max-w-40 wrap-break-word whitespace-normal">
        {row.original.category.name}
      </span>
    ),
  },
  {
    accessorKey: "price",
    header: "Precio",
    sortFn: "basic",
    cell: ({ row }) => (
      <span className="tabular-nums">{formatPrice(row.original.price)}</span>
    ),
  },
  {
    id: "availability",
    accessorFn: (product) => (product.available ? "available" : "unavailable"),
    header: "Estado",
    filterFn: "equalsString",
    enableSorting: false,
    cell: ({ row }) => (
      <Badge variant={row.original.available ? "default" : "secondary"}>
        {row.original.available ? "Disponible" : "Agotado"}
      </Badge>
    ),
  },
  {
    id: "actions",
    header: "Acciones",
    enableSorting: false,
    cell: ({ row }) => (
      <CatalogRowActions
        name={row.original.name}
        editHref={`/admin/productos/${row.id}/editar`}
        viewHref={`/menu/${row.original.slug}`}
        deleteSuccessMessage="Producto borrado."
        deleteAction={deleteProductAction.bind(null, row.id)}
      />
    ),
  },
];

export function ProductsTable({
  products,
  categories,
}: {
  products: ProductRow[];
  categories: { id: string; name: string }[];
}) {
  return (
    <AdminDataTable
      data={products}
      columns={productColumns}
      rightAlignedColumnIds={["price", "availability", "actions"]}
      label="Productos"
      searchLabel="Buscar productos por nombre"
      deleteAction={deleteProductsAction}
      filters={[
        {
          columnId: "category",
          label: "Categoría",
          options: categories.map(({ id, name }) => ({
            value: id,
            label: name,
          })),
        },
        {
          columnId: "availability",
          label: "Disponibilidad",
          options: [
            { value: "available", label: "Disponible" },
            { value: "unavailable", label: "Agotado" },
          ],
        },
      ]}
    />
  );
}
