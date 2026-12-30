/** Displays salary payment history and records new or existing deposits. */
"use client";
import { useState } from "react";
import Link from "next/link";
import type { SalaryPaymentRequest } from "@/models/salary";
import type { SalaryData } from "../hooks/useSalaryData";
import { DataTable } from "@/components/ui/DataTable";
import { SalaryPaymentPopup } from "@/components/forms/SalaryPaymentPopup";
import { useProcess } from "@/hooks/useProcess";
import { ProcessPopup } from "@/components/ui/ProcessPopup";
import { accountLabel, formatDate } from "@/utils/format";
import { money, paymentTotals, validCurrency } from "../utils/salary";
import { salaryService } from "@/services/salary.service";

export function SalaryPayments({data,refresh,loading}: {data:SalaryData;refresh:()=>void;loading:boolean}) {
  const [open,setOpen]=useState(false);
  const process=useProcess();
  const sources=data.accounts.filter(a=>a.section==="salary"&&validCurrency(a.currency));
  function save(request:SalaryPaymentRequest) {
    void process.run("Recording salary payment.",async()=>{
      await salaryService.createPayment(request);
      setOpen(false);refresh();
      return "Salary recorded. Allocation plan saved.";
    });
  }
  return <>
    <section className="sheet">
      <div className="sheet-title records-toolbar"><h2>Salary payment history</h2><button className="record-primary" disabled={loading||!sources.length} onClick={()=>setOpen(true)}>+ Record salary</button></div>
      {!sources.length&&<p className="records-empty">Create a Salary account with a currency in <Link href="/accounts">Accounts</Link> before recording pay.</p>}
      {!data.payments.length?<p className="records-empty">No salary payments recorded yet.</p>:<DataTable>
        <thead><tr><th>Date</th><th>Receiving account</th><th>Description</th><th>Salary</th><th>Planned</th><th>Actual sent</th><th>Pending</th></tr></thead>
        <tbody>{data.payments.map(payment=>{
          const account=data.accounts.find(a=>a.bankAccountId===payment.bankAccountId), total=paymentTotals(payment);
          return <tr key={payment.salaryPaymentId}><td>{formatDate(payment.date)}</td><td>{account?accountLabel(account):"Account #"+payment.bankAccountId}</td><td>{payment.description||"Salary payment"}</td>
            <td className="number-cell">{money(payment.amount,payment.currency)}</td><td className="number-cell">{money(total.planned,payment.currency)}</td><td className="number-cell">{money(total.actual,payment.currency)}</td><td>{total.pending}</td></tr>;
        })}</tbody>
      </DataTable>}
      <Link className="record-secondary salary-bottom-link" href="/salary/allocations">Review allocation plans</Link>
    </section>
    {open&&<SalaryPaymentPopup accounts={data.accounts} busy={process.busy} onClose={()=>setOpen(false)} onSave={save}/>}
    <ProcessPopup status={process.status}/>
  </>;
}
