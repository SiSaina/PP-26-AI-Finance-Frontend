/** Provides a reusable modal for creating or editing a bank account. */
"use client";

import { formatAmount } from "@/utils/format";
import type { BankAccount } from "@/models/bankAccount";
import type { BankAccountRequest } from "@/models/api";
import { Popup } from "@/components/ui/Popup";

export function AccountFormPopup({ account, busy, onClose, onSave }: {
  account: BankAccount | null;
  busy: boolean;
  onClose: () => void;
  onSave: (account: BankAccountRequest) => void;
}) {
  return <Popup title={account ? "Edit account" : "Create account"} locked={busy} onClose={onClose}>
    <form onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      onSave({
        // An empty string explicitly clears the saved name; null would preserve it on update.
        accountName: String(fields.get("accountName") ?? "").trim(),
        accountNumber: String(fields.get("accountNumber")).trim() || null,
        balance: Number(fields.get("balance")),
        currency: String(fields.get("currency")).trim().toUpperCase() || null,
      });
    }}>
      <fieldset className="popup-fields" disabled={busy}>
        <label>Account name<input name="accountName" maxLength={100} placeholder="e.g. Everyday or Savings" defaultValue={account?.accountName ?? ""}/></label>
        <label>Account number<input name="accountNumber" placeholder="Account number" defaultValue={account?.accountNumber ?? ""}/></label>
        {account && <label>Initial balance<input type="text" readOnly value={account.initialBalance == null ? "Not recorded" : formatAmount(account.initialBalance)}/></label>}
        <label>{account ? "Current balance" : "Initial balance"}<input name="balance" type="number" required step="0.01" min={-90071992547409.91} max={90071992547409.91} defaultValue={account?.balance ?? ""}/></label>
        <label>Currency<input name="currency" placeholder="NZD" defaultValue={account ? account.currency ?? "" : "NZD"}/></label>
        <div className="popup-actions">
          <button type="button" className="record-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="record-primary">{account ? "Save changes" : "Create account"}</button>
        </div>
      </fieldset>
    </form>
  </Popup>;
}
