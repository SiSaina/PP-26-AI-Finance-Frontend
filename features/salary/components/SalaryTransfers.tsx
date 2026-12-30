/** Records confirmed allocations and other actual Salary-account transfers. */
"use client";
import { useState } from "react";
import { DataTable } from "@/components/ui/DataTable";
import { TransferFormPopup, type AllocationSelection } from "@/components/forms/TransferFormPopup";
import { ProcessPopup } from "@/components/ui/ProcessPopup";
import { useProcess } from "@/hooks/useProcess";
import { salaryService } from "@/services/salary.service";
import type { AccountTransferRequest, AccountTransfer } from "@/models/salary";
import type { BankAccount } from "@/models/bankAccount";
import type { SalaryData } from "../hooks/useSalaryData";
import { AllocationTable } from "./AllocationTable";
import { money, validCurrency } from "../utils/salary";
import { accountLabel, formatDate } from "@/utils/format";

export function TransferTable({accounts,transfers}:{accounts:BankAccount[];transfers:AccountTransfer[]}) {
  const label=(id:number)=>{const a=accounts.find(account=>account.bankAccountId===id);return a?accountLabel(a):"Account #"+id;};
  return transfers.length?<DataTable><thead><tr><th>Date</th><th>From</th><th>To</th><th>Sent</th><th>Received</th><th>Fee</th><th>FX rate</th><th>Balance handling</th></tr></thead>
    <tbody>{transfers.map(row=><tr key={row.accountTransferId}><td>{formatDate(row.date)}{row.description&&<small className="salary-muted salary-block">{row.description}</small>}</td><td>{label(row.sourceAccountId)}</td><td>{label(row.destinationAccountId)}</td><td className="number-cell">{money(row.sourceAmount,row.sourceCurrency)}</td><td className="number-cell">{money(row.receivedAmount,row.destinationCurrency)}</td><td className="number-cell">{money(row.feeAmount,row.sourceCurrency)}</td><td>{row.sourceCurrency===row.destinationCurrency?"—":row.exchangeRate?.toFixed(6)??"—"}</td><td>{row.affectsBalance?"Applied":"Historical"}</td></tr>)}</tbody></DataTable>:<p className="records-empty">No confirmed transfers.</p>;
}

export function SalaryTransfers({data,refresh,loading,allocations=false}:{data:SalaryData;refresh:()=>void;loading:boolean;allocations?:boolean}) {
  const [popup,setPopup]=useState<{selection?:AllocationSelection}|null>(null);
  const process=useProcess();
  const related=new Set(data.accounts.filter(a=>a.section==="salary").map(a=>a.bankAccountId));
  const linked=new Set(data.payments.flatMap(p=>p.allocations.map(a=>a.accountTransferId)));
  const transfers=data.transfers.filter(t=>related.has(t.sourceAccountId)||related.has(t.destinationAccountId)||linked.has(t.accountTransferId));
  const canTransfer=data.accounts.filter(a=>validCurrency(a.currency)).length>=2&&data.accounts.some(a=>a.section==="salary"&&validCurrency(a.currency));
  function save(request:AccountTransferRequest) {
    if(!popup)return;
    void process.run("Recording actual transfer.",async()=>{
      if(popup.selection){
        const {sourceAccountId: _source,destinationAccountId: _destination,...amounts}=request;
        void _source; void _destination;
        await salaryService.confirmAllocation(popup.selection.allocation.salaryAllocationId,amounts);
      }else await salaryService.createTransfer(request);
      setPopup(null);refresh();
      return "Transfer recorded successfully.";
    });
  }
  return <>
    {allocations?<AllocationTable payments={data.payments} accounts={data.accounts} transfers={data.transfers} onConfirm={loading?undefined:(payment,allocation)=>setPopup({selection:{payment,allocation}})}/>:<section className="sheet">
      <div className="sheet-title records-toolbar"><h2>Transfer history</h2><button className="record-primary" disabled={loading||!canTransfer} onClick={()=>setPopup({})}>+ Record transfer</button></div>
      <p className="salary-muted">Transfer principal is not income or spending. Fees are recorded as expenses in the source currency.</p>
      <TransferTable accounts={data.accounts} transfers={transfers}/>
    </section>}
    {popup&&<TransferFormPopup accounts={data.accounts} selection={popup.selection} busy={process.busy} onClose={()=>setPopup(null)} onSave={save}/>}
    <ProcessPopup status={process.status}/>
  </>;
}
