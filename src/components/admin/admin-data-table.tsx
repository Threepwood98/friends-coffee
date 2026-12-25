"use client";

import {
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_equalsString,
  filterFn_includesString,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_basic,
  sortFn_text,
  tableFeatures,
  useTable,
  type ColumnDef,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { BulkDeleteControls } from "@/components/admin/bulk-delete-controls";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const features = tableFeatures({
  columnFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  sortedRowModel: createSortedRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
    equalsString: filterFn_equalsString,
  },
  sortFns: { basic: sortFn_basic, text: sortFn_text },
});

export type AdminTableFeatures = typeof features;

interface TableFilter {
  columnId: string;
  label: string;
  options: { value: string; label: string }[];
}

interface AdminDataTableProps<T extends { id: string; name: string }> {
  data: T[];
  columns: ColumnDef<AdminTableFeatures, T>[];
  rightAlignedColumnIds?: readonly string[];
  label: string;
  searchLabel: string;
  filters?: TableFilter[];
  rowEditor?: { id: string; renderCells: (row: T) => ReactNode } | null;
  deleteAction: (
    ids: string[],
  ) => Promise<{ message: string; deletedIds: string[] }>;
}

export function AdminDataTable<T extends { id: string; name: string }>({
  data,
  columns,
  rightAlignedColumnIds,
  label,
  searchLabel,
  filters = [],
  rowEditor,
  deleteAction,
}: AdminDataTableProps<T>) {
  const [isConfirming, setIsConfirming] = useState(false);
  const supportsInlineEditing = rowEditor !== undefined;
  const table = useTable({
    features,
    data,
    columns,
    getRowId: (row) => row.id,
    autoResetPageIndex: !supportsInlineEditing,
  });

  const rows = table.getRowModel().rows;
  const selected = table.getSelectedRowModel().rows;
  const hiddenCount =
    selected.length - table.getFilteredSelectedRowModel().rows.length;
  const pageCount = table.getPageCount();
  const pageIndex = table.state.pagination.pageIndex;
  const nameColumn = table.getColumn("name");
  const isLocked = isConfirming || rowEditor != null;

  useEffect(() => {
    const lastPageIndex = Math.max(0, pageCount - 1);
    if (supportsInlineEditing && pageIndex > lastPageIndex) {
      table.setPageIndex(lastPageIndex);
    }
  }, [pageCount, pageIndex, supportsInlineEditing, table]);

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <fieldset
        className="flex min-w-0 flex-wrap items-center gap-3"
        disabled={isLocked}
        aria-label={`Filtros de ${label.toLowerCase()}`}
      >
        <Input
          type="search"
          aria-label={searchLabel}
          placeholder={searchLabel}
          className="sm:max-w-64"
          value={String(nameColumn?.getFilterValue() ?? "")}
          onChange={(event) => {
            nameColumn?.setFilterValue(event.target.value);
            table.setPageIndex(0);
          }}
        />
        {filters.map(({ columnId, label: filterLabel, options }) => {
          const column = table.getColumn(columnId);
          return (
            <select
              key={columnId}
              aria-label={filterLabel}
              className="h-12 min-w-0 max-w-full rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
              value={String(column?.getFilterValue() ?? "")}
              onChange={(event) => {
                column?.setFilterValue(event.target.value || undefined);
                table.setPageIndex(0);
              }}
            >
              <option value="">{filterLabel}: todas</option>
              {options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          );
        })}
        {table.state.columnFilters.length > 0 ? (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              table.resetColumnFilters();
              table.setPageIndex(0);
            }}
          >
            Limpiar filtros
          </Button>
        ) : null}
      </fieldset>
      <fieldset
        className="min-w-0 rounded-xl border bg-card"
        disabled={isConfirming}
        aria-label={label}
      >
        <Table aria-label={label}>
          <TableHeader className="bg-muted/50">
            {table.getHeaderGroups().map((group) => (
              <TableRow key={group.id}>
                <TableHead className="w-12">
                  <Checkbox
                    aria-label="Seleccionar toda la página"
                    checked={table.getIsAllPageRowsSelected()}
                    indeterminate={
                      table.getIsSomePageRowsSelected() &&
                      !table.getIsAllPageRowsSelected()
                    }
                    disabled={isLocked || rows.length === 0}
                    onCheckedChange={(checked) =>
                      table.toggleAllPageRowsSelected(checked)
                    }
                    className="mx-auto"
                    // className="mx-auto size-5 after:-inset-y-3"
                  />
                </TableHead>
                {group.headers.map((header) => {
                  const direction = header.column.getIsSorted();
                  const SortIcon =
                    direction === "asc"
                      ? ArrowUp
                      : direction === "desc"
                        ? ArrowDown
                        : ArrowUpDown;
                  return (
                    <TableHead
                      key={header.id}
                      className={
                        rightAlignedColumnIds?.includes(header.column.id)
                          ? "text-right"
                          : undefined
                      }
                      aria-sort={
                        direction === "asc"
                          ? "ascending"
                          : direction === "desc"
                            ? "descending"
                            : undefined
                      }
                    >
                      {header.column.getCanSort() ? (
                        <Button
                          type="button"
                          variant="ghost"
                          // size="sm"
                          disabled={isLocked}
                          onClick={() => {
                            header.column.toggleSorting(direction === "asc");
                            table.setPageIndex(0);
                          }}
                        >
                          <table.FlexRender header={header} />
                          <SortIcon data-icon="inline-end" aria-hidden />
                        </Button>
                      ) : (
                        <table.FlexRender header={header} />
                      )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length ? (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() ? "selected" : undefined}
                  data-editing={rowEditor?.id === row.id ? "true" : undefined}
                  className="data-[editing=true]:bg-muted/50"
                >
                  <TableCell>
                    <Checkbox
                      aria-label={`Seleccionar ${row.original.name}`}
                      checked={row.getIsSelected()}
                      onCheckedChange={(checked) => row.toggleSelected(checked)}
                      disabled={isLocked}
                      className="mx-auto"
                      // className="mx-auto size-5 after:-inset-y-3"
                    />
                  </TableCell>
                  {rowEditor?.id === row.id
                    ? rowEditor.renderCells(row.original)
                    : row.getAllCells().map((cell) => (
                         <TableCell
                           key={cell.id}
                           className={
                             rightAlignedColumnIds?.includes(cell.column.id)
                               ? "text-right"
                               : undefined
                           }
                         >
                          <table.FlexRender cell={cell} />
                        </TableCell>
                      ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length + 1}
                  className="h-24 text-center text-muted-foreground"
                >
                  {data.length
                    ? "No hay resultados para estos filtros."
                    : "Todavía no hay elementos."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </fieldset>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-sm text-muted-foreground">
          {pageCount
            ? `Página ${table.state.pagination.pageIndex + 1} de ${pageCount}`
            : "0 resultados"}
        </p>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={isLocked || !table.getCanPreviousPage()}
            onClick={() => table.previousPage()}
          >
            Anterior
          </Button>
          <Button
            type="button"
            variant="outline"
            disabled={isLocked || !table.getCanNextPage()}
            onClick={() => table.nextPage()}
          >
            Siguiente
          </Button>
        </div>
      </div>
      <BulkDeleteControls
        selectedIds={selected.map((row) => row.id)}
        hiddenCount={hiddenCount}
        disabled={rowEditor != null}
        isConfirming={isConfirming}
        onConfirmingChange={setIsConfirming}
        deleteAction={deleteAction}
        onDeleted={(deletedIds, complete) => {
          if (complete) {
            table.resetRowSelection();
            return;
          }
          const deleted = new Set(deletedIds);
          table.setRowSelection((current) =>
            Object.fromEntries(
              Object.entries(current).filter(([id]) => !deleted.has(id)),
            ),
          );
        }}
      />
    </div>
  );
}
