import Link from "next/link";

import { CatalogDeleteDialog } from "@/components/admin/catalog-delete-dialog";
import { buttonVariants } from "@/components/ui/button";
import { Edit2Icon, EyeIcon } from "lucide-react";

interface CatalogRowActionsProps {
  name: string;
  editHref: string;
  viewHref: string;
  deleteSuccessMessage: string;
  deleteAction: () => Promise<{ message: string }>;
}

const linkClassName = buttonVariants({ variant: "outline", size: "sm" });

export function CatalogRowActions({
  name,
  editHref,
  viewHref,
  deleteSuccessMessage,
  deleteAction,
}: CatalogRowActionsProps) {
  return (
    <div className="flex items-start justify-end gap-2">
      <Link
        href={editHref}
        prefetch={false}
        className={linkClassName}
        aria-label={`Editar ${name}`}
      >
        <Edit2Icon />
      </Link>
      <Link
        href={viewHref}
        prefetch={false}
        className={linkClassName}
        aria-label={`Ver en la carta: ${name}`}
      >
        <EyeIcon />
      </Link>
      <CatalogDeleteDialog
        itemLabel={name}
        successMessage={deleteSuccessMessage}
        onConfirmAction={deleteAction}
      />
    </div>
  );
}
