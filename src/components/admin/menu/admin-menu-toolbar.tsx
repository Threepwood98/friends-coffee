"use client";

import { FolderPlus, ListChecks, Plus, X } from "lucide-react";

import { LinkButton } from "@/components/admin/link-button";
import { Button } from "@/components/ui/button";

import { useAdminMenu } from "./admin-menu-provider";

export function AdminMenuToolbar() {
  const { isAdmin, selectionMode, toggleSelectionMode } = useAdminMenu();

  if (!isAdmin) {
    return null;
  }

  return (
    <section
      aria-label="Gestión de la carta"
      className="mt-6 flex flex-col gap-4 rounded-[1.75rem] border-2 border-dashed border-peephole bg-card/85 p-4 shadow-sm sm:mt-0 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="min-w-0">
        <p className="font-heading text-2xl leading-none text-coffee">
          Modo administrador
        </p>
        <p className="mt-1 text-sm text-muted-foreground">
          Gestiona la carta sin salir del menú.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <LinkButton href="/admin/categorias" variant="outline" size="sm">
          <FolderPlus data-icon="inline-start" aria-hidden />
          Añadir categoría
        </LinkButton>
        <LinkButton href="/admin/productos/nuevo" variant="highlight" size="sm">
          <Plus data-icon="inline-start" aria-hidden />
          Añadir producto
        </LinkButton>
        <Button
          type="button"
          size="sm"
          variant={selectionMode ? "default" : "secondary"}
          aria-pressed={selectionMode}
          onClick={toggleSelectionMode}
        >
          {selectionMode ? (
            <X data-icon="inline-start" aria-hidden />
          ) : (
            <ListChecks data-icon="inline-start" aria-hidden />
          )}
          {selectionMode ? "Cancelar selección" : "Seleccionar"}
        </Button>
      </div>
    </section>
  );
}
