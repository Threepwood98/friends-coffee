"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { authClient } from "@/lib/auth-client";

export type MenuSelectionType = "product" | "category";

export interface PendingMenuDelete {
  type: MenuSelectionType;
  id: string;
  name: string;
}

interface AdminMenuContextValue {
  isAdmin: boolean;
  selectionMode: boolean;
  selectedProducts: ReadonlySet<string>;
  selectedCategories: ReadonlySet<string>;
  selectedCount: number;
  pendingDelete: PendingMenuDelete | null;
  toggleSelectionMode: () => void;
  exitSelectionMode: () => void;
  toggleItem: (type: MenuSelectionType, id: string) => void;
  deselect: (type: MenuSelectionType, ids: string[]) => void;
  requestDelete: (item: PendingMenuDelete) => void;
  cancelDelete: () => void;
}

const AdminMenuContext = createContext<AdminMenuContextValue | null>(null);

export function AdminMenuProvider({ children }: { children: ReactNode }) {
  const { data } = authClient.useSession();
  const [selectionMode, setSelectionMode] = useState(false);
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(
    () => new Set(),
  );
  const [selectedCategories, setSelectedCategories] = useState<Set<string>>(
    () => new Set(),
  );
  const [pendingDelete, setPendingDelete] = useState<PendingMenuDelete | null>(
    null,
  );

  const isAdmin = data?.user.role === "ADMIN";

  const toggleSelectionMode = useCallback(() => {
    setSelectionMode((current) => !current);
    setSelectedProducts(new Set());
    setSelectedCategories(new Set());
    setPendingDelete(null);
  }, []);

  const exitSelectionMode = useCallback(() => {
    setSelectionMode(false);
    setSelectedProducts(new Set());
    setSelectedCategories(new Set());
  }, []);

  const toggleItem = useCallback((type: MenuSelectionType, id: string) => {
    const update = (current: Set<string>) => {
      const next = new Set(current);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    };

    if (type === "product") {
      setSelectedProducts(update);
    } else {
      setSelectedCategories(update);
    }
  }, []);

  const deselect = useCallback((type: MenuSelectionType, ids: string[]) => {
    if (ids.length === 0) {
      return;
    }

    const update = (current: Set<string>) => {
      const next = new Set(current);

      for (const id of ids) {
        next.delete(id);
      }

      return next;
    };

    if (type === "product") {
      setSelectedProducts(update);
    } else {
      setSelectedCategories(update);
    }
  }, []);

  const requestDelete = useCallback((item: PendingMenuDelete) => {
    setPendingDelete(item);
  }, []);

  const cancelDelete = useCallback(() => {
    setPendingDelete(null);
  }, []);

  const value = useMemo<AdminMenuContextValue>(
    () => ({
      isAdmin,
      selectionMode,
      selectedProducts,
      selectedCategories,
      selectedCount: selectedProducts.size + selectedCategories.size,
      pendingDelete,
      toggleSelectionMode,
      exitSelectionMode,
      toggleItem,
      deselect,
      requestDelete,
      cancelDelete,
    }),
    [
      cancelDelete,
      deselect,
      exitSelectionMode,
      isAdmin,
      pendingDelete,
      requestDelete,
      selectedCategories,
      selectedProducts,
      selectionMode,
      toggleItem,
      toggleSelectionMode,
    ],
  );

  return (
    <AdminMenuContext.Provider value={value}>
      {children}
    </AdminMenuContext.Provider>
  );
}

export function useAdminMenu() {
  const context = useContext(AdminMenuContext);

  if (!context) {
    throw new Error("useAdminMenu must be used within AdminMenuProvider.");
  }

  return context;
}
