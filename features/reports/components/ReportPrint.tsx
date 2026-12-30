/** Renders the printable financial report layout for PDF export. */
import { APP_NAME } from "../../../config/brand.ts";
import { accountLabel, formatAmount as money, formatDate as dateLabel } from "../../../utils/format.ts";
import type { ReportAccount } from "@/models/report";
import type { AccountSection } from "@/models/bankAccount";
import type { ReportMode, ReportPeriod, ReportRow, monthlyExpenses, reportTotals } from "@/features/reports/utils/reports";

type PrintReportProps = {
  section?: AccountSection;
  mode: ReportMode;
  period: ReportPeriod;
  today: string;
  accounts: ReportAccount[];
  accountId: number;
  rows: ReportRow[];
  totals: ReturnType<typeof reportTotals>;
  expenseSummaries: {currency: string; groups: ReturnType<typeof monthlyExpenses>}[];
};


/** Keep the portable report independent of the interactive page, theme and expanded sections. */
export function ReportPrint({section, mode, period, today, accounts, accountId, rows, totals, expenseSummaries}: PrintReportProps) {
  const selected = accounts.find(account => account.bankAccountId === accountId);
  const title = mode === "weekly" ? "Weekly financial report" : "Monthly financial report";
  return <article className="report-print" aria-label={title}>
    <header>
      <p className="print-brand">{APP_NAME}</p>
      <h1>{title}</h1>
      {section && <p>Section: {section === "salary" ? "Salary" : "Everyday"}</p>}
      <p>{dateLabel(period.start)} - {dateLabel(period.end)}</p>
      <p>Account: {selected ? `${accountLabel(selected)} (${selected.currency || "Unspecified currency"})` : "All accounts"}</p>
      <p>{period.end >= today ? `In progress, through ${dateLabel(today)}` : "Completed period"} | Exported {dateLabel(today)}</p>
    </header>

    <h2>Financial summary</h2>
    {totals.length ? <table>
      <thead><tr><th>Currency</th><th className="print-number">Current bank balance</th><th className="print-number">Income</th><th className="print-number">Expenses</th><th className="print-number">Net cash flow</th></tr></thead>
      <tbody>{totals.map(total => <tr key={total.currency}>
        <td>{total.currency}</td><td className="print-number">{money(total.balance)}</td><td className="print-number">{money(total.income)}</td><td className="print-number">{money(total.expenses)}</td><td className="print-number">{money(total.net)}</td>
      </tr>)}</tbody>
    </table> : <p>No bank accounts available.</p>}
    {totals.length > 0 && <p className="print-note print-balance-note">Current bank balance is the saved account balance when the report data was loaded, not a historical closing balance for the selected period. Income and expenses include historical imports that did not change the saved balance.</p>}

    {mode === "monthly" && expenseSummaries.map(({currency, groups}) => <section key={currency}>
      <h2>Monthly spending breakdown - {currency}</h2>
      <table>
        <thead><tr><th>Expense group</th><th>Category</th><th className="print-number">Amount</th></tr></thead>
        <tbody>{groups.map(group => <ExpenseRows key={group.name} group={group}/>)}</tbody>
      </table>
    </section>)}

    <h2>{mode === "weekly" ? "Weekly" : "Monthly"} transactions ({rows.length})</h2>
    {rows.length ? <table className="print-transactions">
      <colgroup><col className="print-date"/><col className="print-description"/><col className="print-account"/><col className="print-category"/><col className="print-amount"/></colgroup>
      <thead><tr><th>Date</th><th>Description</th><th>Account</th><th>Category</th><th className="print-number">Amount</th></tr></thead>
      <tbody>{rows.map(row => <tr key={row.transactionId}>
        <td>{dateLabel(row.date)}</td><td>{row.description || "No description"}</td>
        <td>{accountLabel(row.account)}</td><td>{row.isTransferPrincipal?"Internal transfer":row.category?.name || "Uncategorised"}</td>
        <td className="print-number">{row.amount > 0 ? "+" : ""}{money(row.amount)} {row.currency}</td>
      </tr>)}</tbody>
    </table> : <p>No transactions in this period.</p>}
    <p className="print-note">Internal transfer principal is excluded from income and expenses; transfer fees remain expenses. Monthly groups use recorded categories and recognisable rent or electricity descriptions. Currencies are reported separately.</p>
  </article>;
}

function ExpenseRows({group}: {group: ReturnType<typeof monthlyExpenses>[number]}) {
  return <>
    <tr className="print-group-total"><td>{group.name}</td><td>{group.transactions.length} transactions</td><td className="print-number">{money(group.total)}</td></tr>
    {group.categories.map(category => <tr key={category.name}><td/><td>{category.name}</td><td className="print-number">{money(category.total)}</td></tr>)}
  </>;
}
