/** Category API operations. */
import { request } from "./api-client.ts";
import type { Category } from "@/models/category";

export const categoryService = {
  categories: () => request<Category[]>("/api/transactions/categories"),
  createCategory: (name: string) => request<Category>("/api/transactions/categories", "POST", {name}),
  updateCategory: (id: number, name: string) => request<Category>("/api/transactions/categories/" + id, "PUT", {name}),
  deleteCategory: (id: number) => request<void>("/api/transactions/categories/" + id, "DELETE"),
};
