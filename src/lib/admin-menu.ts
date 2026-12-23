export interface CategoryDeletionCandidate {
  id: string;
  name: string;
  productCount: number;
}

export interface CategoryDeletionPartition {
  deletable: CategoryDeletionCandidate[];
  blocked: CategoryDeletionCandidate[];
}

export function partitionCategoriesForDeletion(
  categories: CategoryDeletionCandidate[],
): CategoryDeletionPartition {
  return {
    deletable: categories.filter((category) => category.productCount === 0),
    blocked: categories.filter((category) => category.productCount > 0),
  };
}

export function blockedCategoriesMessage(
  blocked: CategoryDeletionCandidate[],
): string {
  if (blocked.length === 0) {
    return "";
  }

  const names = blocked.map((category) => `«${category.name}»`).join(", ");

  return blocked.length === 1
    ? `No se puede borrar ${names}: todavía tiene productos. Muévelos o bórralos primero.`
    : `No se pueden borrar ${names}: todavía tienen productos. Muévelos o bórralos primero.`;
}
