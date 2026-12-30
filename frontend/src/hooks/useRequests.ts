"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getRequests } from "@/lib/api";
import { ALL_CATEGORIES } from "@/lib/constants";
import type { CategoryFilter, RequestItem } from "@/lib/types";

export type LoadStatus = "loading" | "ready" | "error";

export function useRequests() {
  const [category, setCategory] = useState<CategoryFilter>(ALL_CATEGORIES);
  const [items, setItems] = useState<RequestItem[]>([]);
  const [status, setStatus] = useState<LoadStatus>("loading");

  const categoryRef = useRef<CategoryFilter>(ALL_CATEGORIES);
  const controllerRef = useRef<AbortController | null>(null);

  const fetchItems = useCallback((target: CategoryFilter) => {
    controllerRef.current?.abort();
    const controller = new AbortController();
    controllerRef.current = controller;

    getRequests(target, controller.signal).then(
      (loaded) => {
        if (controller.signal.aborted) return;
        setItems(loaded);
        setStatus("ready");
      },
      () => {
        if (controller.signal.aborted) return;
        setStatus((current) => (current === "loading" ? "error" : current));
      },
    );
  }, []);

  useEffect(() => {
    fetchItems(categoryRef.current);
    return () => controllerRef.current?.abort();
  }, [fetchItems]);

  const selectCategory = useCallback(
    (next: CategoryFilter) => {
      categoryRef.current = next;
      setCategory(next);
      setItems([]);
      setStatus("loading");
      fetchItems(next);
    },
    [fetchItems],
  );

  const addCreated = useCallback(
    (item: RequestItem) => {
      const current = categoryRef.current;
      if (current === ALL_CATEGORIES || current === item.category) {
        setItems((previous) => [item, ...previous.filter((other) => other.id !== item.id)]);
      }
      fetchItems(current);
    },
    [fetchItems],
  );

  return { category, items, status, selectCategory, addCreated };
}
