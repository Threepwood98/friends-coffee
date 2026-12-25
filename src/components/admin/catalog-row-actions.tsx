"use client";

import { MoreHorizontal } from "lucide-react";
import Link from "next/link";

import { ConfirmDeleteButton } from "@/components/admin/confirm-delete-button";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface CatalogRowActionsProps {
  name: string;
  editHref: string;
  onEdit?: () => void;
  disabled?: boolean;
  triggerId?: string;
  viewHref: string;
  deleteAction: () => Promise<{ message: string }>;
}

export function CatalogRowActions({
  name,
  editHref,
  onEdit,
  disabled,
  triggerId,
  viewHref,
  deleteAction,
}: CatalogRowActionsProps) {
  return (
    <div className="flex justify-end">
      <ConfirmDeleteButton
        itemLabel={name}
        onConfirmAction={deleteAction}
        renderTrigger={(beginConfirm) => (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  id={triggerId}
                  variant="ghost"
                  size="icon"
                  aria-label={`Acciones para ${name}`}
                  disabled={disabled}
                />
              }
            >
              <MoreHorizontal aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="min-w-40">
              <DropdownMenuGroup>
                {onEdit ? (
                  <DropdownMenuItem className="min-h-11" onClick={onEdit}>
                    Editar
                  </DropdownMenuItem>
                ) : null}
                <DropdownMenuItem
                  className="min-h-11"
                  render={<Link href={editHref} />}
                >
                  {onEdit ? "Edición completa" : "Editar"}
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="min-h-11"
                  render={<Link href={viewHref} />}
                >
                  Ver en la carta
                </DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                className="min-h-11"
                variant="destructive"
                onClick={beginConfirm}
              >
                Borrar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      />
    </div>
  );
}
