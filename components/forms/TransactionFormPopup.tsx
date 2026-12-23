/** Provides a shared create/edit transaction form with category selection. */
"use client";

import { CategoryOptions } from "@/components/shared/CategoryOptions";
import { AccountOptions } from "@/components/shared/AccountOptions";
import { useState } from "react";
import { useUser } from "@/context/SessionContext";
import { detectCategory, readCategoryRules } from "@/context/AppContext";
import type { BankAccount } from "@/models/bankAccount";
import type { Category } from "@/models/category";
import type { Transaction } from "@/models/transaction";
import type { TransactionEntryInput } from "@/models/api";
import { Popup } from "@/components/ui/Popup";

export type TransactionInput = TransactionEntryInput;

export function TransactionFormPopup({ accounts, accountId, categories, busy, initial, onClose, onSave }: {
  accounts: BankAccount[];
  accountId: number;
  categories: Category[];
  busy: boolean;
  initial?: Transaction;
  onClose: () => void;
  onSave: (id: number, transaction: TransactionInput) => void;
}) {
  const { userId } = useUser();
  const [description, setDescription] = useState(initial?.description ?? "");
  const [rules] = useState(() => readCategoryRules(userId));
  const [categoryChoice, setCategoryChoice] = useState(initial ? String(initial.categoryId ?? "") : "auto");
  const match = detectCategory(description, null, categories, rules);
  return <Popup title={initial ? "Edit transaction" : "Create transaction"} locked={busy} onClose={onClose}>
    <form onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      const date = String(fields.get("date"));
      onSave(initial?.bankAccountId ?? Number(fields.get("account")), {
        date: initial && date === initial.date.slice(0, 10) ? initial.date : date,
        description: String(fields.get("description")).trim() || null,
        amount: Number(fields.get("amount")),
        categoryId: categoryChoice === "auto" ? match.categoryId : Number(categoryChoice) || null,
      });
    }}>
      <fieldset disabled={busy} className="popup-fields">
        <label>Bank account<select required name="account" disabled={!!initial} defaultValue={initial?.bankAccountId ?? (accountId || accounts[0]?.bankAccountId || "")}>
          <AccountOptions accounts={accounts}/>
        </select></label>
        <label>Date<input required name="date" type="date" defaultValue={initial?.date.slice(0, 10)}/></label>
        <label>Description<input name="description" value={description} onChange={event => setDescription(event.target.value)} placeholder="Transaction description"/></label>
        <label>Amount<input required name="amount" type="number" step="0.01" min={-90071992547409.91} max={90071992547409.91} placeholder="0.00" defaultValue={initial?.amount}/></label>
        <small>{initial ? "The original bank account and balance tracking status stay unchanged. If this transaction affected the balance, saving adjusts it by the difference between the old and new amount." : "Spending (negative) reduces your balance; income (positive) increases it. Only record amounts not already included in your saved balance."}</small>
        <label>Category<select name="category" value={categoryChoice} onChange={event => setCategoryChoice(event.target.value)}>
          <option value="auto">Automatic{match.name ? " · " + match.name : " · Uncategorised"}</option>
          <option value="">Uncategorised</option>
          <CategoryOptions categories={categories}/>
        </select></label>
        {categoryChoice === "auto" && match.source === "rule" && <small>Using your saved matching rule.</small>}
        <div className="popup-actions">
          <button type="button" className="record-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="record-primary">{initial ? "Save changes" : "Create transaction"}</button>
        </div>
      </fieldset>
    </form>
  </Popup>;
}
