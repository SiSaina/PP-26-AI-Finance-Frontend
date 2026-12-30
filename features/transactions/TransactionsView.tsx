/** Lists, creates, edits and deletes transactions and refreshes affected account balances. */
"use client";

import { AccountOptions } from "@/components/shared/AccountOptions";
import { PageHeader } from "@/components/layout/PageHeader";
import { formatAmount } from "@/utils/format";
import { useState } from "react";
import { useTransactions } from "@/hooks/useTransactions";
import { useCategories } from "@/hooks/useCategories";
import { useSearchParams, useRouter } from "next/navigation";
import { accountBalances, transactionService, useAccounts } from "@/context/AppContext";
import type { Transaction } from "@/models/transaction";
import { parseSection, sectionLabel, type AccountSection, type BankAccount } from "@/models/bankAccount";
import { SectionTabs } from "@/components/shared/SectionTabs";
import { TransactionTable } from "@/components/shared/TransactionTable";
import Link from "next/link";
import { TransactionFormPopup, type TransactionInput } from "@/components/forms/TransactionFormPopup";
import { ProcessPopup } from "@/components/ui/ProcessPopup";
import { useProcess } from "@/hooks/useProcess";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function Transactions() {
  const params = useSearchParams();
  const router = useRouter();
  const section = parseSection(params.get("section"));
  return <>
    <PageHeader title="Transactions" className="records-heading"/>
    <SectionTabs section={section} onChange={next => {
      if (next !== section) router.replace("/transactions?section=" + next, {scroll:false});
    }}/>
    <SectionTransactions key={section} section={section}/>
  </>;
}

/** Remount scoped data when switching sections so stale rows and forms cannot leak between tabs. */
function SectionTransactions({section}: {section: AccountSection}) {
  const { accounts, error, loading, refresh } = useAccounts(section);
  return <>
    {error && <p className="records-error" role="alert">{error} {accounts && "Showing previously loaded balances."} <button className="record-secondary" onClick={refresh}>Retry</button></p>}
    {!accounts && !error && <section className="sheet" role="status">Loading accounts…</section>}
    {accounts && <AccountTransactions section={section} accounts={accounts} balancesUpdating={loading} balancesError={!!error} onRefreshAccounts={refresh}/>}
  </>;
}

function AccountTransactions({ section, accounts, balancesUpdating, balancesError, onRefreshAccounts }: { section: AccountSection; accounts: BankAccount[]; balancesUpdating: boolean; balancesError: boolean; onRefreshAccounts: () => void }) {
  const params = useSearchParams();
  const requested = Number(params.get("account"));
  const [filter, setFilter] = useState<{ query: number; account: number } | null>(null);
  const accountId = filter?.query === requested ? filter.account : (accounts.some(a => a.bankAccountId === requested) ? requested : 0);
  const { history, setHistory, error: historyError, refresh: refreshHistory } = useTransactions(accounts.map(account => account.bankAccountId), section);
  const { categories, error: categoryError, refresh: refreshCategories } = useCategories();
  const error = historyError || categoryError;
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [deleting, setDeleting] = useState<Transaction | null>(null);
  const process = useProcess();
  const balances = accountBalances(accounts.filter(account => !accountId || account.bankAccountId === accountId));

  function save(id: number, transaction: TransactionInput) {
    void process.run("Creating transaction…", async () => {
      await transactionService.createTransaction({bankAccountId:id, ...transaction});
      setCreating(false);
      setFilter({query: requested, account: id});
      refreshHistory();
      onRefreshAccounts();
      return "Transaction created successfully.";
    });
  }

  function update(_accountId: number, transaction: TransactionInput) {
    if (!editing) return;
    void process.run("Updating transaction.", async () => {
      await transactionService.updateTransaction(editing.transactionId, transaction);
      setEditing(null);
      refreshHistory();
      onRefreshAccounts();
      return "Transaction updated successfully.";
    });
  }

  function remove() {
    if (!deleting) return;
    const id = deleting.transactionId;
    void process.run("Deleting transaction…", async () => {
      await transactionService.deleteTransaction(id);
      setHistory(current => current?.filter(row => row.transactionId !== id) ?? null);
      setDeleting(null);
      onRefreshAccounts();
      return "Transaction deleted successfully.";
    });
  }

  const visible = history?.filter(t => accounts.some(account => account.bankAccountId === t.bankAccountId) && (!accountId || t.bankAccountId === accountId));

  return <>
    <section className="sheet transaction-list">
      <div className="sheet-title records-toolbar">
        <h2>{sectionLabel(section)} transactions {visible && "(" + visible.length + ")"}</h2>
        <div className="record-actions">
          <Link className="record-secondary" href={"/scan?section=" + section + (accountId ? "&account=" + accountId : "")}>Scan statement</Link>
          <button className="record-primary" disabled={!accounts.length || !categories} onClick={() => setCreating(true)}>+ Create transaction</button>
        </div>
      </div>
      {accounts.length === 0 ? <p>No bank accounts yet. <Link href="/accounts">Create an account first.</Link></p> : <>
        <div className="records-toolbar">
          <label>Bank account <select className="record-select" value={accountId || ""} onChange={e => setFilter({query: requested, account: Number(e.target.value)})}>
            <option value="">All accounts</option>
            <AccountOptions accounts={accounts}/>
          </select></label>
          <button className="record-secondary" disabled={balancesUpdating || process.busy} onClick={() => {refreshHistory(); refreshCategories(); onRefreshAccounts();}}>Refresh</button>
        </div>
        <div className="records-toolbar" aria-live="polite">
          {balancesUpdating ? <span>Updating bank balances.</span> : <>
            <strong>{balancesError ? "Last loaded bank balance" : "Current bank balance"}</strong>
            {balances.map(total => <span key={total.currency}>{formatAmount(total.balance)} {total.currency}</span>)}
          </>}
        </div>
        {error && <p role="alert" className="records-error">{error}</p>}
        {!visible && !error && <p role="status">Loading transactions…</p>}
        {visible && <TransactionTable rows={visible} accounts={accounts} onEdit={categories && !process.busy ? setEditing : undefined} onDelete={process.busy ? undefined : setDeleting}/>}
      </>}
    </section>
    {creating && categories && <TransactionFormPopup accounts={accounts} accountId={accountId} categories={categories} busy={process.busy} onClose={() => setCreating(false)} onSave={save}/>}
    {editing && categories && <TransactionFormPopup key={editing.transactionId} initial={editing} accounts={accounts} accountId={editing.bankAccountId} categories={categories} busy={process.busy} onClose={() => setEditing(null)} onSave={update}/>}
    {deleting && <ConfirmDialog title="Delete transaction?" busy={process.busy} onConfirm={remove} onClose={() => setDeleting(null)}>
      <p>Delete this transaction? This cannot be undone.</p>
      <p>{deleting.affectsBalance ? "The bank balance will automatically reverse this transaction." : "This transaction was saved without affecting the balance, so deleting it will not change the balance."}</p>
      </ConfirmDialog>}
    <ProcessPopup status={process.status}/>
  </>;
}

