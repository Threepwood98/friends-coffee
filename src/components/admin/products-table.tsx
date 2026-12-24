"use client";

import type { ColumnDef } from "@tanstack/react-table";
import Image from "next/image";
import { Coffee } from "lucide-react";

import { deleteProductAction, deleteProductsAction } from "@/actions/products";
import {
  AdminDataTable,
  type AdminTableFeatures,
} from "@/components/admin/admin-data-table";
import { CatalogRowActions } from "@/components/admin/catalog-row-actions";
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

const columns: ColumnDef<AdminTableFeatures, ProductRow>[] = [
  {
    accessorKey: "name",
    header: "Producto",
    sortFn: "text",
    filterFn: "includesString",
    cell: ({ row }) => (
      <div className="flex min-w-40 max-w-80 items-center gap-3 font-medium whitespace-normal">
        {row.original.imageUrl ? (
          <Image
            src={row.original.imageUrl}
            alt=""
            width={40}
            height={40}
            className="size-10 shrink-0 rounded-md object-cover"
          />
        ) : (
          <span
            className="grid size-10 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground"
            aria-hidden
          >
            <Coffee className="size-4" />
          </span>
        )}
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
    header: "Precio (CUP)",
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
        editHref={`/admin/productos/${row.original.id}/editar`}
        viewHref={`/menu/${row.original.slug}`}
        deleteAction={deleteProductAction.bind(null, row.original.id)}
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
      columns={columns}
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
