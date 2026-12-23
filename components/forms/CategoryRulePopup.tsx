/** Provides a reusable modal for creating or editing merchant category rules. */
"use client";

import { CategoryOptions } from "@/components/shared/CategoryOptions";
import type { Category } from "@/models/category";
import type { CategoryRule } from "@/features/categories/utils/category-rules";
import { Popup } from "@/components/ui/Popup";

export function CategoryRulePopup({ rule, categories, categoryId, phrase, busy, error, onClose, onSave }: {
  rule: CategoryRule | null; categories: Category[]; categoryId?: number; phrase?: string; busy: boolean; error: string; onClose: () => void;
  onSave: (phrase: string, categoryId: number) => void;
}) {
  const selected = rule?.categoryId ?? categoryId;
  return <Popup title={rule ? "Edit matching rule" : "Create matching rule"} locked={busy} onClose={onClose}>
    <form onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      onSave(String(fields.get("phrase")), Number(fields.get("category")));
    }}>
      <fieldset className="popup-fields" disabled={busy}>
        <label>Transaction name or merchant<input name="phrase" required maxLength={160} defaultValue={rule?.phrase ?? phrase ?? ""} placeholder="e.g. Pak N Save"/></label>
        <label>Assign to category<select name="category" required defaultValue={categories.some(c => c.categoryId === selected) ? selected : ""}>
          <option value="">Choose a category</option>
          <CategoryOptions categories={categories}/>
        </select></label>
        <small>Matches a phrase anywhere in the transaction description, ignoring case and punctuation.</small>
        {error && <p role="alert">{error}</p>}
        <div className="popup-actions"><button type="button" className="record-secondary" onClick={onClose}>Cancel</button><button type="submit" className="record-primary">{rule ? "Save changes" : "Create rule"}</button></div>
      </fieldset>
    </form>
  </Popup>;
}
