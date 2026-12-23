/** Provides a reusable modal for creating or renaming a transaction category. */
"use client";

import type { Category } from "@/models/category";
import { Popup } from "@/components/ui/Popup";

export function CategoryFormPopup({ category, busy, onClose, onSave }: {
  category: Category | null; busy: boolean; onClose: () => void; onSave: (name: string) => void;
}) {
  return <Popup title={category ? "Edit category" : "Create category"} locked={busy} onClose={onClose}>
    <form onSubmit={event => {
      event.preventDefault();
      const name = String(new FormData(event.currentTarget).get("name")).trim();
      if (name) onSave(name);
    }}>
      <fieldset className="popup-fields" disabled={busy}>
        <label>Category name<input name="name" required defaultValue={category?.name ?? ""} maxLength={100} placeholder="e.g. Groceries" /></label>
        <div className="popup-actions"><button type="button" className="record-secondary" onClick={onClose}>Cancel</button><button className="record-primary">{category ? "Save changes" : "Create category"}</button></div>
      </fieldset>
    </form>
  </Popup>;
}
