"use client";

import { useAdminMenu } from "./admin-menu-provider";

export function AdminSelectionSpacer() {
  const { isAdmin, selectionMode, pendingDelete } = useAdminMenu();

  if (!isAdmin || (!selectionMode && !pendingDelete)) {
    return null;
  }

  return <div aria-hidden className="h-28" />;
}
