"use client";

import { useEffect, useState } from "react";
import { browserApi, type ApiCategory } from "./api";

let saved: { items: ApiCategory[]; expires: number } | undefined;
let pending: Promise<ApiCategory[]> | undefined;
function readCategories() {
  if (saved && saved.expires > Date.now()) return Promise.resolve(saved.items);
  pending ??= browserApi<ApiCategory[]>("/categories", { signal: AbortSignal.timeout(15_000) })
    .then((items) => {
      saved = { items, expires: Date.now() + 60_000 };
      return items;
    })
    .finally(() => { pending = undefined; });
  return pending;
}
export function useNavigationCategories() {
  const [items, setItems] = useState<ApiCategory[]>([]);
  useEffect(() => {
    let current = true;
    void readCategories().then((data) => { if (current) setItems(data); }).catch(() => {});
    return () => { current = false; };
  }, []);
  return items;
}
