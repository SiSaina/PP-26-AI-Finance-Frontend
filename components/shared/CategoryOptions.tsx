/** Renders available category choices inside a native select. */
import type { Category } from "@/models/category";

export function CategoryOptions({ categories }: { categories: Category[] }) {
  return <>{categories.map(category => <option key={category.categoryId} value={category.categoryId}>{category.name}</option>)}</>;
}
