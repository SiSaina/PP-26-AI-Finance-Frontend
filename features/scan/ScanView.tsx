/** Renders scanning, successful import feedback and review components. */
"use client";

import { PageHeader } from "@/components/layout/PageHeader";
import { RequireSession } from "@/context/SessionContext";
import Link from "next/link";
import { formatAmount } from "@/utils/format";
import { useStatementScan } from "./hooks/useStatementScan";
import { StatementUpload } from "./components/StatementUpload";
import { TransactionReview } from "./components/TransactionReview";
import "./scan.css";

export default function ScanStatement() {
  return <div className="scanner">
    <PageHeader title="Scan statement" eyebrow={<>Transactions <span>/</span> Import</>}/>
    <RequireSession><StatementForm /></RequireSession>
  </div>;
}

function StatementForm() {
  const state = useStatementScan();
  const { accounts, error, saved, accountId, account, balanceRefreshError, busy, retryBalanceRefresh } = state;
  return <>
    {!accounts && !error && <p>Loading bank accounts…</p>}
    {accounts?.length === 0 && <section className="sheet">
      <h2>Add a bank account first</h2>
      <p>Choose where your transactions will be saved before scanning.</p>
      <Link href="/accounts">Create an account →</Link>
    </section>}
    {saved && <section className="sheet" role="status">
      <h2>Imported {saved.count} transaction{saved.count === 1 ? "" : "s"} into account #{accountId}.</h2>
      <p>{saved.mode === "historical" ? "Historical transactions saved without changing the account balance." : "New transactions saved with their balance effects."}</p>
      {account && !balanceRefreshError && !busy && <p>Current bank balance: {formatAmount(account.balance)} {account.currency}</p>}
      <Link href={"/transactions?section=" + (account?.section ?? "everyday") + "&account=" + accountId}>View saved transactions →</Link>
    </section>}
    {balanceRefreshError && <div className="scan-feedback" role="alert">{balanceRefreshError} <button disabled={!!busy} onClick={retryBalanceRefresh}>Refresh balances</button></div>}
    {!!accounts?.length && <fieldset disabled={!!busy} className="scan-layout">
      <StatementUpload state={state}/>
      <TransactionReview state={state}/>
    </fieldset>}
    {busy && <p className="scan-feedback" role="status">{busy}</p>}
    {error && <div role="alert" className="scan-feedback">{error} {!accounts && <button onClick={() => window.location.reload()}>Retry</button>}</div>}
  </>;
}
