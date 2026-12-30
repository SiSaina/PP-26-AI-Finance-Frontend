/** Records a new salary deposit or links an existing imported transaction without double-counting. */
"use client";
import { useEffect, useRef, useState } from "react";
import { Popup } from "@/components/ui/Popup";
import { AccountOptions } from "@/components/shared/AccountOptions";
import { transactionService } from "@/services/transaction.service";
import { todayInNewZealand } from "@/features/reports/utils/reports";
import { currencyOf, money, validCurrency, validMoney } from "@/features/salary/utils/salary";
import type { BankAccount } from "@/models/bankAccount";
import type { Transaction } from "@/models/transaction";
import type { SalaryPaymentRequest } from "@/models/salary";

export function SalaryPaymentPopup({accounts,busy,onClose,onSave}: {
  accounts:BankAccount[]; busy:boolean; onClose:()=>void; onSave:(request:SalaryPaymentRequest)=>void;
}) {
  const sources=accounts.filter(account=>account.section==="salary" && validCurrency(account.currency));
  const [sourceId,setSourceId]=useState(sources[0]?.bankAccountId ?? 0);
  const [mode,setMode]=useState<"new"|"historical"|"existing">("new");
  const [amount,setAmount]=useState("");
  const [date,setDate]=useState(todayInNewZealand);
  const [description,setDescription]=useState("");
  const [existingId,setExistingId]=useState(0);
  const [history,setHistory]=useState<{id:number; rows:Transaction[]; error:string}|null>(null);
  const [error,setError]=useState("");
  const requestId=useRef<string|null>(null);
  const source=sources.find(account=>account.bankAccountId===sourceId);
  const eligible=history?.id===sourceId ? history.rows.filter(row=>row.amount>0 && row.salaryPaymentId==null && row.accountTransferId==null) : [];
  const selected=eligible.find(row=>row.transactionId===existingId);
  useEffect(()=>{
    if(mode!=="existing" || !sourceId)return;
    let active=true;
    transactionService.history(sourceId).then(({data})=>{if(active)setHistory({id:sourceId,rows:data,error:""});})
      .catch(err=>{if(active)setHistory({id:sourceId,rows:[],error:err.message});});
    return ()=>{active=false;};
  },[mode,sourceId]);
  function submit() {
    const value=mode==="existing"? selected?.amount : Number(amount);
    const paymentDate=mode==="existing"? selected?.date.slice(0,10):date;
    if(!source || value===undefined || !validMoney(value) || !paymentDate || paymentDate<"1900-01-01" || paymentDate>todayInNewZealand()){
      setError("Choose a valid salary account, date and positive amount (up to two decimals).");return;
    }
    if(mode==="existing" && !selected){setError("Select an existing unlinked deposit.");return;}
    requestId.current ??= crypto.randomUUID();
    setError("");
    onSave({requestId:requestId.current,bankAccountId:sourceId,date:paymentDate,amount:value,
      description:(description.trim() || (mode==="existing"?selected?.description:null)) ?? null,
      existingTransactionId:mode==="existing"?existingId:null,affectsBalance:mode==="new"});
  }
  return <Popup title="Record salary payment" locked={busy} onClose={onClose}>
    <form onSubmit={event=>{event.preventDefault();submit();}}><fieldset className="popup-fields" disabled={busy}>
      <label>Receiving Salary account<select required value={sourceId} onChange={event=>{setSourceId(Number(event.target.value));setExistingId(0);setError("");}}>
        <option value={0}>Choose account</option><AccountOptions accounts={sources}/>
      </select></label>
      <label>Deposit type<select value={mode} onChange={event=>{setMode(event.target.value as typeof mode);setExistingId(0);setError("");}}>
        <option value="new">New deposit — update bank balance</option>
        <option value="historical">Historical deposit — balance already includes it</option>
        <option value="existing">Link existing saved deposit</option>
      </select></label>
      {mode==="existing"?<>
        <label>Existing transaction<select required value={existingId} onChange={event=>setExistingId(Number(event.target.value))}>
          <option value={0}>Choose an unlinked deposit</option>{eligible.map(row=><option key={row.transactionId} value={row.transactionId}>{row.date.slice(0,10)} · {money(row.amount,currencyOf(source))} · {row.description||"Deposit"}</option>)}
        </select></label>
        {history?.id!==sourceId?<small>Loading deposits…</small>:history.error?<p role="alert" className="records-error">{history.error}</p>:!eligible.length?<small>No eligible deposits found for this account.</small>:null}
      </>:<>
        <label>Salary date<input type="date" required min="1900-01-01" max={todayInNewZealand()} value={date} onChange={event=>setDate(event.target.value)}/></label>
        <label>Amount ({currencyOf(source)||"currency"})<input type="number" required min="0.01" step="0.01" value={amount} onChange={event=>setAmount(event.target.value)}/></label>
      </>}
      <label>Description<input maxLength={200} value={description} onChange={event=>setDescription(event.target.value)} placeholder="Salary payment"/></label>
      <small>The backend saves a snapshot of the current allocation rules. Transfers remain pending until confirmed.</small>
      {error&&<p role="alert" className="records-error">{error}</p>}
      <div className="popup-actions"><button type="button" className="record-secondary" onClick={onClose}>Cancel</button><button type="submit" className="record-primary" disabled={!source || (mode==="existing"&&!selected)}>Record salary</button></div>
    </fieldset></form>
  </Popup>;
}
