/** Displays weekly and monthly financial reports with period selection, balances and PDF export. */
"use client";

import { AccountOptions } from "@/components/shared/AccountOptions";
import { useReport } from "./hooks/useReport";
import { TransactionTable } from "@/components/shared/TransactionTable";
import Link from "next/link";
import { useSession, RequireSession } from "@/context/SessionContext";
import { Icon } from "@/components/ui/Icon";
import { shiftPeriod, exportReportPdf } from "@/context/AppContext";
import { ReportPrint } from "@/features/reports/components/ReportPrint";
import { formatAmount as amount, formatDate as dateLabel } from "@/utils/format";
import { useState } from "react";
import { SectionTabs } from "@/components/shared/SectionTabs";
import { sectionLabel, type AccountSection } from "@/models/bankAccount";
import { reportService } from "@/context/AppContext";
import { reportPdfTitle } from "./utils/report-pdf";


export function ReportsView() {
  const {user, error} = useSession();
  if (!user && !error) return <section className="sheet report-auth">
    <h2>Weekly and monthly reports</h2>
    <p>Sign in to view reports based on your saved transactions.</p>
    <Link className="record-primary" href="/login">Log in</Link>
  </section>;
  return <RequireSession><SectionReports/></RequireSession>;
}

function SectionReports() {
  const [section, setSection] = useState<AccountSection>("everyday");
  return <>
    <SectionTabs section={section} onChange={setSection}/>
    <ReportContent key={section} section={section}/>
  </>;
}

function ReportContent({section}: {section: AccountSection}) {
  const { mode, setMode, accountId, setAccountId, data, error, loading, refresh, today, period,
    currentPeriod, partial, changePeriod, setWeeklyAnchor, rows, totals, expenseSummaries, canExport } = useReport(section);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState("");

  async function downloadPdf() {
    setExportError("");
    if (accountId) {
      // The server export covers the entire section; keep account-specific printing available.
      exportReportPdf(mode, period, section);
      return;
    }
    setExporting(true);
    try {
      const {data: pdf} = await reportService.exportPdf(section, mode, period.start);
      const url = URL.createObjectURL(pdf);
      const link = document.createElement("a");
      link.href = url;
      link.download = reportPdfTitle(mode, period, section) + ".pdf";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (err) {
      setExportError(err instanceof Error ? err.message : "Unable to export the PDF. Please try again.");
    } finally {
      setExporting(false);
    }
  }

  return <div className="financial-report">
    <section className="sheet report-controls">
      <div className="report-tabs" aria-label="Report type">
        <button aria-pressed={mode === "weekly"} onClick={() => setMode("weekly")}>Weekly report</button>
        <button aria-pressed={mode === "monthly"} onClick={() => setMode("monthly")}>Monthly report</button>
      </div>
      <div className="report-period-control">
        <button className="record-secondary" aria-label="Previous period" onClick={() => changePeriod(shiftPeriod(mode, period, -1))}>←</button>
        {mode === "weekly" ?
          <label>Week ending<input type="date" aria-label="Choose a date in the reporting week" value={period.end} max={currentPeriod.end}
            onChange={event => changePeriod(event.target.value)}/></label> :
          <label>Month<input type="month" value={period.start.slice(0, 7)} max={currentPeriod.start.slice(0,7)}
            onChange={event => { if (event.target.value) changePeriod(event.target.value + "-01"); }}/></label>}
        <button className="record-secondary" aria-label="Next period" disabled={period.end >= currentPeriod.end} onClick={() => changePeriod(shiftPeriod(mode, period, 1))}>→</button>
      </div>
      <div className="report-filter">
        <label>Account<select className="record-select" value={accountId} onChange={e => setAccountId(Number(e.target.value))}>
          <option value={0}>All {sectionLabel(section)} accounts</option>
          <AccountOptions accounts={data?.accounts ?? []}/>
        </select></label>
        <button className="record-secondary" disabled={loading} onClick={refresh}>Refresh</button>
        <button className="record-primary" disabled={!canExport || exporting} onClick={() => void downloadPdf()} title={accountId ? "Open the print dialog and choose Save as PDF" : "Download the PDF for this section and period"}>{exporting ? "Exporting..." : "Export PDF"}</button>
      </div>
    </section>
    {exportError && <p role="alert" className="records-error">{exportError}</p>}
    <div className="report-period-heading">
      <div><h2>{sectionLabel(section)} · {dateLabel(period.start)} - {dateLabel(period.end)}</h2>
        <p>{mode === "weekly" ? "Monday to Sunday" : "Calendar month"}{partial ? " · In progress, through " + dateLabel(today) : " · Completed period"}</p></div>
      {mode === "weekly" && <button className="record-secondary" onClick={() => setWeeklyAnchor(today)}>Current week</button>}
    </div>
    {loading && <p role="status">Loading transactions…</p>}
    {error && <p role="alert" className="records-error">{error} {data && "Previously loaded data is displayed below."}</p>}
    {data && !data.accounts.length && <section className="sheet"><h2>No {sectionLabel(section)} accounts yet</h2><p className="records-empty">Add a bank account to start tracking your reports.</p><Link href="/accounts" className="record-secondary">Go to accounts</Link></section>}
    {totals.map(total => <section key={total.currency} className="sheet report-summary">
      <span className="report-currency">{total.currency}</span>
      <div><small><Icon name="wallet" width="16"/> Current bank balance</small><strong>{amount(total.balance)}</strong></div>
      <div><small><Icon name="arrow-down-left" width="16"/> Income</small><strong>{amount(total.income)}</strong></div>
      <div><small><Icon name="arrow-up-right" width="16"/> Expenses</small><strong>{amount(total.expenses)}</strong></div>
      <div><small>Net cash flow</small><strong>{total.net > 0 ? "+" : ""}{amount(total.net)}</strong></div>
    </section>)}
    {totals.length > 0 && <p className="report-footnote">The current bank balance comes from the saved bank accounts. Income and expenses include all recorded activity in the selected period, including historical imports that did not change the saved balance. Refresh to load the latest balance.</p>}
    {data && data.accounts.length > 0 && (mode === "weekly" ?
      <section className="sheet"><div className="sheet-title"><h2>Weekly transactions ({rows.length})</h2></div><TransactionTable report emptyMessage="No transactions in this period." rows={rows}/></section> :
      <>
        {expenseSummaries.map(total => <section className="sheet monthly-expenses" key={total.currency}>
          <div className="sheet-title"><h2>Monthly spending · {total.currency}</h2></div>
          {total.groups.map(group => <details key={group.name} className="report-expense-group">
            <summary>
              <div><strong>{group.name}</strong><small>{group.transactions.length} transaction{group.transactions.length !== 1 ? "s" : ""}</small></div>
              <span>{total.expenses > 0 ? Math.round(group.total / total.expenses * 100) : 0}%</span>
              <b>{amount(group.total)}</b>
            </summary>
            <div className="report-expense-details">
              {group.categories.length > 0 && <ul>{group.categories.map(category => <li key={category.name}><span>{category.name}</span><strong>{amount(category.total)}</strong></li>)}</ul>}
              <TransactionTable report emptyMessage="No transactions in this period." rows={group.transactions}/>
            </div>
          </details>)}
        </section>)}
        <section className="sheet"><div className="sheet-title"><h2>Monthly income</h2></div><TransactionTable report emptyMessage="No transactions in this period." rows={rows.filter(row => row.amount > 0 && !row.isTransferPrincipal)}/></section>
        {rows.some(row=>row.isTransferPrincipal)&&<section className="sheet"><div className="sheet-title"><h2>Internal transfers</h2></div><TransactionTable report rows={rows.filter(row=>row.isTransferPrincipal)}/></section>}
      </>)}
    {data && data.accounts.length > 0 && <p className="report-footnote">Internal transfer principal is excluded from income and expenses; transfer fees remain expenses. Monthly groups use recorded categories and recognisable rent or electricity descriptions.</p>}
    {canExport && data && <ReportPrint section={section} mode={mode} period={period} today={today} accounts={data.accounts} accountId={accountId} rows={rows} totals={totals} expenseSummaries={expenseSummaries}/>}
  </div>;
}
