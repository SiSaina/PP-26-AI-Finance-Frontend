/** Builds the portable financial report from the same saved data displayed in Reports. */
import type { AccountSection } from "@/models/bankAccount";
import type { ReportAccount } from "@/models/report";
import type { ReportMode, ReportPeriod, ReportRow, reportTotals, monthlyExpenses } from "./reports.ts";
import { PdfDocument } from "../../../utils/pdf-document.ts";
import { accountLabel, accountMetadata, formatAmount as money, formatDate as date } from "../../../utils/format.ts";

type FinancialPdfData = {
  section: AccountSection;
  mode: ReportMode;
  period: ReportPeriod;
  today: string;
  accounts: ReportAccount[];
  accountId: number;
  rows: ReportRow[];
  totals: ReturnType<typeof reportTotals>;
  expenseSummaries: { currency: string; groups: ReturnType<typeof monthlyExpenses> }[];
};
const number = (label: string, width: number) => ({ label, width, align: "right" as const });

export function createFinancialPdf({ section, mode, period, today, accounts, accountId, rows, totals, expenseSummaries }: FinancialPdfData) {
  const selected = accounts.find(account => account.bankAccountId === accountId);
  const scope = selected ? accountLabel(selected) : "All accounts";
  const doc = new PdfDocument(
    mode === "weekly" ? "Weekly financial report" : "Monthly financial report",
    date(period.start) + " - " + date(period.end),
    (section === "salary" ? "Salary" : "Everyday") + " | " + scope + " | " +
      (period.end >= today ? "Through " + date(today) : "Completed period") + " | Generated " + date(today),
  );

  doc.heading("Financial overview");
  doc.table([{label:"Currency",width:14},number("Current balance",24),number("Income",20),number("Expenses",20),number("Net cash flow",22)],
    totals.map(t=>[t.currency,money(t.balance),money(t.income),money(t.expenses),money(t.net)]));
  doc.paragraph("Current balances are the saved bank balances when the report was loaded, not historical closing balances. Income and expenses include recorded historical imports; internal transfer principal is excluded.");

  doc.heading("Bank account balances");
  doc.table([{label:"Account",width:34},{label:"Bank / account type",width:34},{label:"Currency",width:12},number("Current balance",20)],
    accounts.filter(a=>!accountId||a.bankAccountId===accountId).map(a=>[accountLabel(a),accountMetadata(a)||"-",a.currency||"Unspecified",money(a.balance)]));

  if(mode==="monthly") {
    for(const {currency,groups} of expenseSummaries) {
      doc.heading("Spending breakdown - "+currency);
      const total=groups.reduce((sum,g)=>sum+g.total,0);
      doc.table([{label:"Expense group",width:32},{label:"Categories",width:38},number("Share",12),number("Amount",18)],
        groups.filter(g=>g.transactions.length>0).map(g=>[g.name,g.categories.map(c=>c.name+" ("+money(c.total)+")").join("; ")||"-",total?Math.round(g.total/total*100)+"%":"0%",money(g.total)]),"No expenses in this currency for the selected period.");
    }
  }
  const transfers=rows.filter(row=>row.isTransferPrincipal);
  if(transfers.length) {
    doc.heading("Internal transfer activity");
    doc.table([{label:"Currency",width:22},number("Principal received",39),number("Principal sent",39)],
      totals.map(t=>{
        const items=transfers.filter(r=>r.currency===t.currency);
        const sum=(direction:number)=>items.filter(r=>r.amount*direction>0).reduce((n,r)=>n+Math.round(Math.abs(r.amount)*100),0)/100;
        return [t.currency,money(sum(1)),money(sum(-1))];
      }));
    doc.paragraph("Transfer fees remain expenses. Transfer principal is listed separately to avoid double-counting income or spending.");
  }
  doc.heading("Transaction detail ("+rows.length+")");
  doc.table([{label:"Date",width:15},{label:"Description",width:29},{label:"Account",width:19},{label:"Category",width:19},number("Amount / currency",18)],
    rows.map(r=>[date(r.date),r.description||"No description",accountLabel(r.account),r.isTransferPrincipal?"Internal transfer":r.category?.name||"Uncategorised",(r.amount>0?"+":"")+money(r.amount)+" "+r.currency]));
  return doc.toBlob();
}
