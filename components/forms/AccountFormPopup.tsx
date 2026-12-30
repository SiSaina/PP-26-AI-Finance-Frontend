/** Provides a reusable modal for creating or editing a bank account. */
"use client";

import { useId, useState } from "react";
import { estimatedMonthlyInterest } from "@/utils/finance";
import { formatAmount, formatDate } from "@/utils/format";
import { accountSections, parseSection, sectionLabel, type BankAccount } from "@/models/bankAccount";
import type { BankAccountRequest } from "@/models/api";
import { Popup } from "@/components/ui/Popup";

export function AccountFormPopup({ account, busy, onClose, onSave }: {
  account: BankAccount | null;
  busy: boolean;
  onClose: () => void;
  onSave: (account: BankAccountRequest) => void;
}) {
  const typeListId = useId();
  const [balance, setBalance] = useState(account?.balance.toString() ?? "");
  const [rate, setRate] = useState(account?.savingsInterestRate?.toString() ?? "");
  const annualRate = Number(rate);
  const interestEnabled = annualRate > 0 && annualRate <= 100;
  const estimate = estimatedMonthlyInterest(Number(balance), annualRate);
  const nextDate = interestEnabled && (account?.savingsInterestRate ?? 0) > 0 && account?.nextSavingsInterestDate
    ? formatDate(account.nextSavingsInterestDate) : interestEnabled ? "Assigned after saving" : "Disabled";

  return <Popup title={account ? "Edit account" : "Create account"} locked={busy} onClose={onClose}>
    <form onSubmit={event => {
      event.preventDefault();
      const fields = new FormData(event.currentTarget);
      onSave({
        // An empty string explicitly clears the saved name; null would preserve it on update.
        accountName: String(fields.get("accountName") ?? "").trim(),
        accountNumber: String(fields.get("accountNumber")).trim() || null,
        accountType: String(fields.get("accountType") ?? "").trim(),
        bankName: String(fields.get("bankName") ?? "").trim(),
        section: parseSection(fields.get("section")),
        // Zero opts out explicitly. Null would preserve the previous rate.
        savingsInterestRate: annualRate,
        balance: Number(fields.get("balance")),
        currency: String(fields.get("currency")).trim().toUpperCase() || null,
      });
    }}>
      <fieldset className="popup-fields" disabled={busy}>
        <label>Financial section<select name="section" defaultValue={account?.section ?? "everyday"}>
          {accountSections.map(section => <option key={section} value={section}>{sectionLabel(section)}</option>)}
        </select></label>
        <small>{account ? "Changing section also moves this account’s existing transaction history." : "Everyday for day-to-day finances; Salary for separate salary and savings accounts."}</small>
        <label>Account name<input name="accountName" maxLength={100} placeholder="e.g. Everyday or Savings" defaultValue={account?.accountName ?? ""}/></label>
        <label>Account type<input name="accountType" list={typeListId} maxLength={50} placeholder="Choose or enter a type" defaultValue={account?.accountType ?? ""}/></label>
        <datalist id={typeListId}><option value="Everyday"/><option value="Savings"/><option value="Credit Card"/><option value="Other"/></datalist>
        <label>Bank name<input name="bankName" maxLength={100} placeholder="e.g. ASB or ANZ" defaultValue={account?.bankName ?? ""}/></label>
        <label>Account number<input name="accountNumber" placeholder="Account number" defaultValue={account?.accountNumber ?? ""}/></label>
        {account && <label>Initial balance<input type="text" readOnly value={account.initialBalance == null ? "Not recorded" : formatAmount(account.initialBalance)}/></label>}
        <label>{account ? "Current balance" : "Initial balance"}<input name="balance" type="number" required step="0.01" min={-90071992547409.91} max={90071992547409.91} value={balance} onChange={event => setBalance(event.target.value)}/></label>
        <label>Currency<input name="currency" placeholder="NZD" defaultValue={account ? account.currency ?? "" : "NZD"}/></label>
        <label>Savings Interest Rate (% p.a.)<input name="savingsInterestRate" type="number" min={0} max={100} step="0.0001" placeholder="0" value={rate} onChange={event => setRate(event.target.value)}/></label>
        <small>Optional. Leave blank or enter 0 to disable estimated interest. The backend credits interest on the 30th (the last day in February).</small>
        <label>Next interest credit date<input readOnly value={nextDate}/></label>
        <label>Estimated monthly interest<input readOnly value={interestEnabled ? formatAmount(estimate) + " (account currency)" : "Disabled"}/></label>
        <small>Estimated using the entered balance and annual rate, not the actual interest calculated by your bank.</small>
        <div className="popup-actions">
          <button type="button" className="record-secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="record-primary">{account ? "Save changes" : "Create account"}</button>
        </div>
      </fieldset>
    </form>
  </Popup>;
}
