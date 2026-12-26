"use client";

import { useEffect } from "react";

import { useToastManager } from "@/components/ui/toast";

export function FlashToast({
  queryKey,
  queryValue,
  title,
}: {
  queryKey: string;
  queryValue: string;
  title: string;
}) {
  const { add } = useToastManager();

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get(queryKey) !== queryValue) return;

    url.searchParams.delete(queryKey);
    window.history.replaceState(null, "", url);
    add({ title, type: "success" });
  }, [add, queryKey, queryValue, title]);

  return null;
}
