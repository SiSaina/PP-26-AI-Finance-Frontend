/** Loads and refreshes transaction categories. */
"use client";

import { useEffect, useState } from "react";
import { categoryService } from "@/services/category.service";
import type { Category } from "@/models/category";

export function useCategories() {
  const [categories, setCategories] = useState<Category[] | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  useEffect(() => {
    let active = true;
    categoryService.categories().then(({data}) => {
      if (active) { setCategories(data); setError(""); }
    }).catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [version]);
  return { categories, setCategories, error, refresh: () => setVersion(v => v + 1) };
}
