/** Shows actual Salary-account balances and lifetime allocation progress. */
import Link from "next/link";
import { accountLabel, accountMetadata, formatDate } from "@/utils/format";
import { estimatedMonthlyInterest } from "@/utils/finance";
import { DataTable } from "@/components/ui/DataTable";
import { SalarySummary } from "./SalarySummary";
import { money } from "../utils/salary";
import type { SalaryData } from "../hooks/useSalaryData";

export function SalaryOverview({data}:{data:SalaryData}) {
  const accounts=data.accounts.filter(a=>a.section==="salary");
  return <>
    <div className="records-toolbar"><h2 className="salary-heading">Salary history overview</h2><Link href="/salary/payments" className="record-primary">Record salary</Link></div>
    <SalarySummary payments={data.payments}/>
    <section className="sheet">
      <div className="sheet-title"><h2>Salary bank accounts</h2><Link href="/accounts" className="record-secondary">Manage accounts</Link></div>
      {!accounts.length?<p className="records-empty">Create accounts in the Salary section to get started.</p>:<DataTable>
        <thead><tr><th>Account</th><th>Current balance</th><th>Interest rate (p.a.)</th><th>Est. monthly interest</th><th>Next credit</th></tr></thead>
        <tbody>{accounts.map(account=><tr key={account.bankAccountId}><td><Link href={"/transactions?section=salary&account="+account.bankAccountId}><strong>{accountLabel(account)}</strong></Link><small className="salary-muted salary-block">{accountMetadata(account)}</small></td><td className="number-cell">{money(account.balance,account.currency)}</td><td>{account.savingsInterestRate?account.savingsInterestRate+"%":"Disabled"}</td><td className="number-cell">{account.savingsInterestRate?money(estimatedMonthlyInterest(account.balance,account.savingsInterestRate),account.currency):"—"}</td><td>{account.nextSavingsInterestDate?formatDate(account.nextSavingsInterestDate):"—"}</td></tr>)}</tbody>
      </DataTable>}
    </section>
    <section className="sheet"><div className="sheet-title"><h2>Recent salary payments</h2><Link href="/salary/payments" className="record-secondary">View history</Link></div>
      {!data.payments.length?<p className="records-empty">No payments recorded.</p>:<div className="salary-stack">{data.payments.slice(0,5).map(payment=><div className="records-toolbar" key={payment.salaryPaymentId}><span>{formatDate(payment.date)} · {payment.description||"Salary payment"}</span><strong>{money(payment.amount,payment.currency)}</strong></div>)}</div>}
    </section>
  </>;
}
