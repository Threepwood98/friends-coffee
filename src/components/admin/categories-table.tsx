"use client";

import type { ColumnDef } from "@tanstack/react-table";

import {
  deleteCategoriesAction,
  deleteCategoryAction,
} from "@/actions/categories";
import {
  AdminDataTable,
  type AdminTableFeatures,
} from "@/components/admin/admin-data-table";
import { CatalogRowActions } from "@/components/admin/catalog-row-actions";

interface CategoryRow {
  id: string;
  name: string;
  slug: string;
  position: number;
  _count: { products: number };
}

const columns: ColumnDef<AdminTableFeatures, CategoryRow>[] = [
  {
    accessorKey: "name",
    header: "Nombre",
    sortFn: "text",
    filterFn: "includesString",
    cell: ({ row }) => (
      <span className="block min-w-28 max-w-56 font-medium wrap-break-word whitespace-normal">
        {row.original.name}
      </span>
    ),
  },
  {
    accessorKey: "slug",
    header: "Slug",
    enableSorting: false,
    cell: ({ row }) => (
      <code className="block min-w-24 max-w-48 text-xs wrap-break-word whitespace-normal text-muted-foreground">
        {row.original.slug}
      </code>
    ),
  },
  {
    accessorKey: "position",
    header: "Posición",
    sortFn: "basic",
  },
  {
    id: "products",
    accessorFn: (category) => category._count.products,
    header: "Productos",
    sortFn: "basic",
  },
  {
    id: "actions",
    header: "Acciones",
    enableSorting: false,
    cell: ({ row }) => (
      <CatalogRowActions
        name={row.original.name}
        editHref={`/admin/categorias/${row.original.id}/editar`}
        viewHref={`/menu#${row.original.slug}`}
        deleteSuccessMessage="Categoría borrada."
        deleteAction={deleteCategoryAction.bind(null, row.original.id)}
      />
    ),
  },
];

export function CategoriesTable({ categories }: { categories: CategoryRow[] }) {
  return (
    <AdminDataTable
      data={categories}
      columns={columns}
      rightAlignedColumnIds={["actions"]}
      label="Categorías"
      searchLabel="Buscar categorías por nombre"
      deleteAction={deleteCategoriesAction}
    />
  );
}
