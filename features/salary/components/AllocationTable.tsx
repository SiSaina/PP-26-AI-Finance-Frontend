/** Read-only or confirmable planned-versus-actual allocation history. */
import type { BankAccount } from "@/models/bankAccount";
import type { AccountTransfer, SalaryAllocation, SalaryPayment } from "@/models/salary";
import { DataTable } from "@/components/ui/DataTable";
import { accountLabel, formatDate } from "@/utils/format";
import { money, paymentTotals } from "../utils/salary";

export function AllocationTable({payments,accounts,transfers,onConfirm}: {
  payments:SalaryPayment[]; accounts:BankAccount[]; transfers:AccountTransfer[];
  onConfirm?: (payment:SalaryPayment, allocation:SalaryAllocation)=>void;
}) {
  const byAccount = new Map(accounts.map(account=>[account.bankAccountId,account]));
  const byTransfer = new Map(transfers.map(transfer=>[transfer.accountTransferId,transfer]));
  const label = (id:number)=>byAccount.has(id)?accountLabel(byAccount.get(id)!):"Account #"+id;
  if(!payments.length)return <p className="records-empty">No salary payments in this view.</p>;
  return <div className="salary-stack">{payments.map(payment=>{
    const total=paymentTotals(payment);
    return <section className="sheet" key={payment.salaryPaymentId}>
      <div className="sheet-title records-toolbar"><div><h2>{formatDate(payment.date)} · {money(payment.amount,payment.currency)}</h2><p className="salary-muted">{label(payment.bankAccountId)}{payment.description?" · "+payment.description:""}</p></div><span className="salary-status">{total.pending} pending</span></div>
      {payment.allocations.length ? <DataTable>
        <thead><tr><th>Destination</th><th>Rule</th><th>Planned</th><th>Actual sent</th><th>Received</th><th>Fee</th><th>Difference</th><th>Status</th></tr></thead>
        <tbody>{payment.allocations.map(row=>{
          const transfer=row.accountTransferId==null?undefined:byTransfer.get(row.accountTransferId);
          const confirmed=row.accountTransferId!=null;
          return <tr key={row.salaryAllocationId}><td>{label(row.destinationAccountId)}</td><td>{row.percentage}%</td>
            <td className="number-cell">{money(row.plannedAmount,payment.currency)}</td>
            <td className="number-cell">{row.actualSourceAmount==null?"—":money(row.actualSourceAmount,payment.currency)}</td>
            <td className="number-cell">{row.actualReceivedAmount==null?"—":money(row.actualReceivedAmount,transfer?.destinationCurrency ?? null)}</td>
            <td className="number-cell">{row.actualFee==null?"—":money(row.actualFee,payment.currency)}</td>
            <td className="number-cell">{row.actualSourceAmount==null?"—":money(row.actualSourceAmount-row.plannedAmount,payment.currency)}</td>
            <td>{confirmed?<span className="salary-status">Confirmed</span>:onConfirm?<button className="record-secondary" onClick={()=>onConfirm(payment,row)}>Confirm transfer</button>:<span className="salary-status">Pending</span>}</td>
          </tr>;
        })}</tbody>
      </DataTable>:<p className="records-empty">No allocation rules were configured when this payment was recorded.</p>}
      <div className="salary-totals"><span>Planned: <b>{money(total.planned,payment.currency)}</b></span><span>Unallocated: <b>{money(total.unallocated,payment.currency)}</b></span><span>Actual sent: <b>{money(total.actual,payment.currency)}</b></span><span>Fees: <b>{money(total.fees,payment.currency)}</b></span><span>After transfers and fees: <b>{money(total.remaining,payment.currency)}</b></span></div>
    </section>;
  })}</div>;
}
