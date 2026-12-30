/** Displays salary totals grouped by currency, including unconfirmed allocation count. */
import type { SalaryPayment } from "@/models/salary";
import { money, salaryTotals } from "../utils/salary";

export function SalarySummary({payments}: {payments:SalaryPayment[]}) {
  if (!payments.length) return <p className="records-empty">No recorded salary payments.</p>;
  return <div className="salary-summary-grid">{salaryTotals(payments).map(total=><section className="sheet salary-summary" key={total.currency}>
    <h3>{total.currency} · {total.count} payment{total.count===1?"":"s"}</h3>
    <div><small>Salary received</small><strong>{money(total.salary,total.currency)}</strong></div>
    <div><small>Planned allocation</small><strong>{money(total.planned,total.currency)}</strong></div>
    <div><small>Actual principal sent</small><strong>{money(total.actual,total.currency)}</strong></div>
    <div><small>Transfer fees</small><strong>{money(total.fees,total.currency)}</strong></div>
    <div><small>Salary less sent and fees</small><strong>{money(total.salary-total.actual-total.fees,total.currency)}</strong></div>
    <small>{total.pending} pending allocation{total.pending===1?"":"s"} · Not a bank balance</small>
  </section>)}</div>;
}
