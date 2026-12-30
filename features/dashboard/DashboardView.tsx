/** Displays the live financial overview, period filters and reporting charts. */
"use client";

import Link from "next/link";
import { useTheme } from "@/hooks/useTheme";
import { PageHeader } from "@/components/layout/PageHeader";
import { Icon } from "@/components/ui/Icon";
import { RequireSession, useSession } from "@/context/SessionContext";
import { TransactionTable } from "@/components/shared/TransactionTable";
import { useDashboard } from "./hooks/useDashboard";
import { BalanceOverview } from "./components/BalanceOverview";
import { CashFlowChart } from "./components/CashFlowChart";
import { SpendingChart } from "./components/SpendingChart";
import { DashboardAccounts } from "./components/DashboardAccounts";

export function Dashboard() {
  const { user, error } = useSession();
  const { appearance, toggleTheme } = useTheme();
  return <>
    <PageHeader title="Dashboard" className="dash-page-heading" eyebrow="Everyday finances / Overview">
      <div className="review-tools"><button title="Switch theme" aria-label="Switch theme" onClick={toggleTheme}><Icon name={appearance === "dark" ? "sun" : "moon"}/></button></div>
    </PageHeader>
    {user || error ? <RequireSession><LiveDashboard/></RequireSession> : <section className="sheet dash-welcome">
      <div><h2>Your finances, in focus.</h2><p>Sign in to view your real account balances, track spending and generate financial reports.</p>
        <div className="record-actions"><Link className="record-primary" href="/login">Log in <Icon name="arrow-up-right" width={16}/></Link><Link className="record-secondary" href="/register">Create account</Link></div>
      </div>
      <div className="dash-welcome-help"><Icon name="report" width={36} height={36}/><h3>New to FinSight AI?</h3><p>Learn how to create accounts, scan statements and run reports.</p><Link href="/support">Read the getting started guide <Icon name="arrow-up-right" width={16}/></Link></div>
    </section>}
  </>;
}

function LiveDashboard() {
  const dashboard = useDashboard();
  const { data, error, loading, refresh, today, month, setMonth, period, balances, currency, setCurrency, accounts, rows, total, recent, cashFlow, spending } = dashboard;
  const monthLabel = new Intl.DateTimeFormat("en-NZ", { month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(period.start + "T00:00:00Z"));
  return <div className="live-dashboard">
    <div className="dashboard-toolbar">
      <div><strong>Everyday · {monthLabel}</strong>{data && <span>{rows.length} recorded transaction{rows.length !== 1 ? "s" : ""}</span>}</div>
      <div className="dash-filters">
        {balances.length > 1 && <label>Currency<select className="record-select" value={currency} onChange={event => setCurrency(event.target.value)}>{balances.map(balance => <option key={balance.currency}>{balance.currency}</option>)}</select></label>}
        <label>Reporting month<input type="month" value={month} max={today.slice(0, 7)} onChange={event => setMonth(event.target.value)}/></label>
        <button className="record-secondary" disabled={loading} onClick={refresh}>Refresh</button>
        <Link className="record-primary" href="/reports">Reports <Icon name="arrow-up-right" width={15}/></Link>
      </div>
    </div>
    {loading && <p role="status" className="dash-status">Loading your finances.</p>}
    {error && <p className="records-error" role="alert">{error}{data && " Showing previously loaded data."}</p>}
    {data && !data.accounts.length && <section className="sheet dash-empty-account">
      <span className="dash-account-icon"><Icon name="wallet"/></span><h2>Add an Everyday bank account</h2>
      <p>Enter your starting balance to track income, expenses and account balances.</p>
      <div className="record-actions"><Link className="record-primary" href="/accounts">Create account</Link><Link className="record-secondary" href="/support">How to use FinSight AI</Link></div>
    </section>}
    {total && <>
      <BalanceOverview total={total} count={accounts.length}/>
      <div className="dash-analysis">
        <CashFlowChart groups={cashFlow} currency={currency}/>
        <SpendingChart groups={spending} currency={currency}/>
      </div>
      <div className="dash-bottom">
        <section className="sheet dash-transactions">
          <div className="dash-card-heading"><div><h2>Recent transactions</h2><p>{monthLabel} · {currency}</p></div><Link className="dash-icon-link" href="/transactions" aria-label="View all transactions"><Icon name="arrow-up-right"/></Link></div>
          <TransactionTable rows={recent} accounts={accounts} emptyMessage="No transactions recorded for this month."/>
          <Link className="dash-view-link" href="/transactions">View all transactions <Icon name="chevron-right" width={16}/></Link>
        </section>
        <DashboardAccounts accounts={accounts}/>
      </div>
      <p className="dashboard-note">Current balances reflect your latest saved bank accounts, not the selected month’s closing balances. Income and expenses are based on recorded transactions for {monthLabel}.</p>
    </>}
  </div>;
}

