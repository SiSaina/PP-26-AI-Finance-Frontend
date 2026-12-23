/** Displays initial and current bank account balances, and manages account creation, editing and deletion. */
"use client";

import { DataTable } from "@/components/ui/DataTable";
import { PageHeader } from "@/components/layout/PageHeader";
import { useState } from "react";
import Link from "next/link";
import { accountService, useAccounts } from "@/context/AppContext";
import { formatAmount as formatBalance } from "@/utils/format";
import type { BankAccount } from "@/models/bankAccount";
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
    const id = form.account?.bankAccountId;
    void process.run(id ? "Saving account…" : "Creating account…", async () => {
      const { data: saved } = id ? await accountService.update(id, account) : await accountService.create(account);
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
          <thead><tr><th>Account number</th><th>Currency</th><th className="number-cell">Initial balance</th><th className="number-cell">Current balance</th><th>Actions</th></tr></thead>
          <tbody>{accounts.map(account => <tr key={account.bankAccountId}>
            <td><div className="record-identity"><span className="icon-tile"><Icon name="wallet"/></span><div><strong>{account.accountNumber || "Unnamed"}</strong><small>Account #{account.bankAccountId}</small></div></div></td>
            <td>{account.currency || "—"}</td>
            <td className="number-cell">{account.initialBalance == null ? <span title="The backend has not recorded an initial balance for this account.">Not recorded</span> : formatBalance(account.initialBalance)}</td>
            <td className="number-cell"><strong>{formatBalance(account.balance)}</strong></td>
            <td><div className="record-actions">
              <Link href={"/transactions?account=" + account.bankAccountId}>Transactions</Link>
              <button onClick={() => setForm({account})}>Edit</button>
              <button onClick={() => setDeleting(account)}>Delete</button>
            </div></td>
          </tr>)}</tbody>
        </DataTable>}
    </section>}
    {form && <AccountFormPopup account={form.account} busy={process.busy} onClose={() => setForm(null)} onSave={saveAccount}/>}
    {deleting && <ConfirmDialog title="Delete account?" busy={process.busy} onConfirm={removeAccount} onClose={() => setDeleting(null)}>
      <p>Delete account {deleting.accountNumber ?? "#" + deleting.bankAccountId}? This cannot be undone.</p>
      </ConfirmDialog>}
    <ProcessPopup status={process.status}/>
  </>;
}

