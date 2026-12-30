/** Displays initial and current bank account balances, and manages account creation, editing and deletion. */
"use client";

import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/layout/PageHeader";
import { useState } from "react";
import Link from "next/link";
import { accountService, useAccounts } from "@/context/AppContext";
import { accountLabel, accountReference, formatDate, formatAmount as formatBalance } from "@/utils/format";
import { estimatedMonthlyInterest } from "@/utils/finance";
import { sectionLabel, type BankAccount } from "@/models/bankAccount";
import type { BankAccountRequest } from "@/models/api";
import { AccountFormPopup } from "@/components/forms/AccountFormPopup";
import { ProcessPopup } from "@/components/ui/ProcessPopup";
import { useProcess } from "@/hooks/useProcess";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Icon } from "@/components/ui/Icon";


export function AccountManager() {
  const { accounts, setAccounts, error:loadError, loading, refresh } = useAccounts();
  const [form, setForm] = useState<{ account: BankAccount | null } | null>(null);
  const [deleting, setDeleting] = useState<BankAccount | null>(null);
  const process = useProcess();

  function saveAccount(account: BankAccountRequest) {
    if (!form) return;
    const previous = form.account;
    const id = previous?.bankAccountId;
    // Avoid overwriting a balance that changed since the form opened when moving only the section.
    const sectionOnly = previous && previous.section !== account.section &&
      account.balance === previous.balance &&
      (account.savingsInterestRate ?? 0) === (previous.savingsInterestRate ?? 0) &&
      (account.currency ?? "").toUpperCase() === (previous.currency ?? "").toUpperCase() &&
      (["accountName", "accountNumber", "accountType", "bankName"] as const).every(key =>
        (account[key] ?? "").trim() === (previous[key] ?? "").trim());
    void process.run(id ? "Saving account…" : "Creating account…", async () => {
      const { data: saved } = id
        ? (sectionOnly ? await accountService.updateSection(id, account.section) : await accountService.update(id, account))
        : await accountService.create(account);
      setAccounts(current => [...(current ?? []).filter(item => item.bankAccountId !== saved.bankAccountId), saved]
        .sort((a, b) => a.bankAccountId - b.bankAccountId));
      setForm(null);
      return id ? "Account updated successfully." : "Account created successfully.";
    });
  }

  function removeAccount() {
    if (!deleting) return;
    const id = deleting.bankAccountId;
    void process.run("Deleting account…", async () => {
      await accountService.remove(id);
      setAccounts(current => current?.filter(item => item.bankAccountId !== id) ?? null);
      setDeleting(null);
      return "Account deleted successfully.";
    });
  }

  return <>
    <PageHeader title="Accounts" className="records-heading">
      <button className="record-primary" disabled={!accounts || loading} onClick={() => setForm({account:null})}>+ Create account</button>
    </PageHeader>
    {loadError && <p className="records-error" role="alert">{loadError} {accounts && "Showing previously loaded balances."} <button className="record-secondary" onClick={refresh}>Retry</button></p>}
    {!accounts && !loadError && <section className="sheet" role="status">Loading accounts…</section>}
    {accounts && <section className="sheet">
      <div className="sheet-title"><h2>Bank accounts ({accounts.length})</h2><button className="record-secondary" disabled={loading} onClick={refresh}>Refresh</button></div>
      {accounts.length === 0 ? <p className="records-empty">No accounts yet. Create an account to get started.</p> :
        <DataTable>
          <thead><tr><th>Account</th><th>Section</th><th>Bank</th><th>Type</th><th>Currency</th><th className="number-cell">Initial balance</th><th className="number-cell">Current balance</th><th>Savings rate (p.a.)</th><th className="number-cell">Est. monthly interest</th><th>Next interest credit</th><th>Actions</th></tr></thead>
          <tbody>{accounts.map(account => <tr key={account.bankAccountId}>
            <td><div className="record-identity"><span className="icon-tile"><Icon name="wallet"/></span><div><strong>{accountLabel(account)}</strong><small>{accountReference(account)}</small></div></div></td>
            <td>{sectionLabel(account.section)}</td>
            <td>{account.bankName || "Not specified"}</td>
            <td>{account.accountType || "Not specified"}</td>
            <td>{account.currency || "—"}</td>
            <td className="number-cell">{account.initialBalance == null ? <span title="The backend has not recorded an initial balance for this account.">Not recorded</span> : formatBalance(account.initialBalance)}</td>
            <td className="number-cell"><strong>{formatBalance(account.balance)}</strong></td>
            <td>{(account.savingsInterestRate ?? 0) > 0 ? account.savingsInterestRate + "%" : "Disabled"}</td>
            <td className="number-cell">{(account.savingsInterestRate ?? 0) > 0 ? formatBalance(estimatedMonthlyInterest(account.balance, account.savingsInterestRate)) : "-"}</td>
            <td>{(account.savingsInterestRate ?? 0) > 0 ? account.nextSavingsInterestDate ? formatDate(account.nextSavingsInterestDate) : "Not scheduled" : "-"}</td>
            <td><div className="record-actions">
              <Link href={"/transactions?section=" + account.section + "&account=" + account.bankAccountId}>Transactions</Link>
              <button onClick={() => setForm({account})}>Edit</button>
              <button onClick={() => setDeleting(account)}>Delete</button>
            </div></td>
          </tr>)}</tbody>
        </DataTable>}
      {accounts.some(account => (account.savingsInterestRate ?? 0) > 0) && <p className="records-empty">Monthly interest is an estimate based on the current saved balance and annual rate. The backend manages the next credit date and records estimated credits; the frontend does not add interest to the balance.</p>}
    </section>}
    {form && <AccountFormPopup account={form.account} busy={process.busy} onClose={() => setForm(null)} onSave={saveAccount}/>}
    {deleting && <ConfirmDialog title="Delete account?" busy={process.busy} onConfirm={removeAccount} onClose={() => setDeleting(null)}>
      <p>Delete account {accountLabel(deleting)}? This cannot be undone.</p>
      </ConfirmDialog>}
    <ProcessPopup status={process.status}/>
  </>;
}

