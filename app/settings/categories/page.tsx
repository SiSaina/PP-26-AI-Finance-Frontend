/** Renders the category settings route. */
import { PageHeader } from "@/components/layout/PageHeader";
import { CategorySettings } from "@/features/categories/CategorySettingsView";
import "@/features/categories/settings.css";

export const metadata = { title: "Categories" };

export default function CategoriesPage() {
  return <>
    <PageHeader title="Categories" eyebrow="Settings"/>
    <CategorySettings/>
  </>;
}
