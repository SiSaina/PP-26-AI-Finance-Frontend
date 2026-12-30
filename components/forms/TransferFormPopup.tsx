/** Confirms an actual allocation or records an actual internal transfer with source-currency fees. */
"use client";
import { useRef, useState } from "react";
import { Popup } from "@/components/ui/Popup";
import { AccountOptions } from "@/components/shared/AccountOptions";
import { todayInNewZealand } from "@/features/reports/utils/reports";
import { cents, currencyOf, money, validCurrency, validMoney, paymentTotals } from "@/features/salary/utils/salary";
import { accountLabel } from "@/utils/format";
import type { BankAccount } from "@/models/bankAccount";
import type { AccountTransferRequest, SalaryAllocation, SalaryPayment } from "@/models/salary";

export type AllocationSelection = {payment:SalaryPayment; allocation:SalaryAllocation};
export function TransferFormPopup({accounts,selection,busy,onClose,onSave}: {
  accounts:BankAccount[]; selection?:AllocationSelection; busy:boolean; onClose:()=>void; onSave:(request:AccountTransferRequest)=>void;
}) {
  const eligible=accounts.filter(account=>validCurrency(account.currency));
  const [sourceId,setSourceId]=useState(selection?.payment.bankAccountId ?? eligible.find(a=>a.section==="salary")?.bankAccountId ?? 0);
  const [destinationId,setDestinationId]=useState(selection?.allocation.destinationAccountId ?? 0);
  const [sent,setSent]=useState(selection ? selection.allocation.plannedAmount.toFixed(2):"");
  const [received,setReceived]=useState("");
  const [fee,setFee]=useState("0");
  const [date,setDate]=useState(todayInNewZealand);
  const [description,setDescription]=useState("");
  const [affectsBalance,setAffectsBalance]=useState(true);
  const [error,setError]=useState("");
  const requestId=useRef<string|null>(null);
  const source=eligible.find(a=>a.bankAccountId===sourceId);
  const destination=eligible.find(a=>a.bankAccountId===destinationId);
  const sourceCurrency=currencyOf(source), destinationCurrency=currencyOf(destination);
  const same=!!sourceCurrency && sourceCurrency===destinationCurrency;
  const sentAmount=Number(sent), receivedAmount=same?sentAmount:Number(received), feeAmount=Number(fee);
  const debit=(cents(sentAmount)+cents(feeAmount))/100;
  const maxPrincipal=selection?(cents(selection.payment.amount)-cents(paymentTotals(selection.payment).actual))/100:undefined;
  function submit() {
    if(!source||!destination||sourceId===destinationId||(!selection&&source.section!=="salary"&&destination.section!=="salary")){
      setError("Choose two different accounts, with at least one Salary account.");return;
    }
    if(selection && sourceCurrency!==selection.payment.currency){setError("The receiving account currency no longer matches this salary payment.");return;}
    if(!validMoney(sentAmount)||!validMoney(receivedAmount)||!validMoney(feeAmount,true)||!validMoney(debit)||
      !date||date<(selection?.payment.date??"1900-01-01")||date>todayInNewZealand()){
      setError("Enter a valid date, positive sent and received amounts, and a non-negative fee, with at most two decimals.");return;
    }
    if(maxPrincipal!==undefined && cents(sentAmount)>cents(maxPrincipal)){setError("The total confirmed principal cannot exceed the salary payment.");return;}
    requestId.current ??= crypto.randomUUID();
    setError("");
    onSave({requestId:requestId.current,sourceAccountId:sourceId,destinationAccountId:destinationId,date,
      sourceAmount:sentAmount,receivedAmount,feeAmount,description:description.trim()||null,affectsBalance});
  }
  return <Popup title={selection?"Confirm allocation transfer":"Record internal transfer"} locked={busy} onClose={onClose}>
    <form onSubmit={event=>{event.preventDefault();submit();}}><fieldset className="popup-fields" disabled={busy}>
      {selection?<><p>{source?accountLabel(source):"Source unavailable"} → {destination?accountLabel(destination):"Destination unavailable"}</p>
        <small>Planned: {money(selection.allocation.plannedAmount,selection.payment.currency)} · Remaining salary principal: {money(maxPrincipal??0,selection.payment.currency)}</small></>:<>
        <label>From<select required value={sourceId} onChange={event=>{setSourceId(Number(event.target.value));setDestinationId(0);setReceived("");}}><option value={0}>Choose source</option><AccountOptions accounts={eligible} groupBySection/></select></label>
        <label>To<select required value={destinationId} onChange={event=>{setDestinationId(Number(event.target.value));setReceived("");}}><option value={0}>Choose destination</option><AccountOptions accounts={eligible.filter(account=>account.bankAccountId!==sourceId && (source?.section==="salary"||account.section==="salary"))} groupBySection/></select></label>
      </>}
      <label>Transfer date<input required type="date" min={selection?.payment.date??"1900-01-01"} max={todayInNewZealand()} value={date} onChange={event=>setDate(event.target.value)}/></label>
      <label>Principal sent ({sourceCurrency||"source currency"})<input required type="number" step="0.01" min="0.01" value={sent} onChange={event=>setSent(event.target.value)}/></label>
      <label>Amount received ({destinationCurrency||"destination currency"})<input required type="number" step="0.01" min="0.01" readOnly={same} value={same?sent:received} onChange={event=>setReceived(event.target.value)}/></label>
      <label>Additional fee ({sourceCurrency||"source currency"})<input required type="number" step="0.01" min="0" value={fee} onChange={event=>setFee(event.target.value)}/></label>
      {source&&destination&&validMoney(sentAmount)&&validMoney(receivedAmount)&&validMoney(feeAmount,true)&&<div className="salary-transfer-preview">
        <strong>Source debit: {money(debit,sourceCurrency)}</strong><span>Destination credit: {money(receivedAmount,destinationCurrency)}</span>
        {!same&&<small>Effective exchange rate: 1 {sourceCurrency} = {(receivedAmount/sentAmount).toFixed(6)} {destinationCurrency}</small>}
      </div>}
      <label>Balance handling<select value={affectsBalance?"new":"historical"} onChange={event=>setAffectsBalance(event.target.value==="new")}>
        <option value="new">Update both account balances</option><option value="historical">Already included in both balances — record only</option>
      </select></label>
      <label>Description<input maxLength={200} value={description} onChange={event=>setDescription(event.target.value)}/></label>
      <small>Confirm only a transfer that actually happened. FinSight records it; it does not send money through your bank.</small>
      {error&&<p role="alert" className="records-error">{error}</p>}
      <div className="popup-actions"><button type="button" className="record-secondary" onClick={onClose}>Cancel</button><button type="submit" className="record-primary" disabled={!source||!destination}>Confirm transfer</button></div>
    </fieldset></form>
  </Popup>;
}
