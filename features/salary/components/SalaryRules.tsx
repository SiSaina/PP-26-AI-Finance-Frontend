/** Manages one receiving account's complete allocation rule set. */
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { AccountOptions } from "@/components/shared/AccountOptions";
import { salaryService } from "@/services/salary.service";
import { useProcess } from "@/hooks/useProcess";
import { ProcessPopup } from "@/components/ui/ProcessPopup";
import type { BankAccount } from "@/models/bankAccount";
import type { SalaryRuleInput } from "@/models/salary";
import { validateRules, validCurrency } from "../utils/salary";

export function SalaryRules({accounts}: {accounts:BankAccount[]}) {
  const sources=accounts.filter(a=>a.section==="salary" && validCurrency(a.currency));
  const [sourceId,setSourceId]=useState(sources[0]?.bankAccountId??0);
  const [busy,setBusy]=useState(false);
  if(!sources.length)return <section className="sheet"><h2>No Salary receiving account</h2><p className="records-empty">Create a Salary account with a valid currency first.</p><Link href="/accounts" className="record-secondary">Manage accounts</Link></section>;
  return <section className="sheet">
    <div className="sheet-title"><h2>Allocation rules</h2></div>
    <label className="salary-field">Receiving account<select className="record-select" disabled={busy} value={sourceId} onChange={event=>setSourceId(Number(event.target.value))}><AccountOptions accounts={sources}/></select></label>
    <RuleEditor key={sourceId} sourceId={sourceId} accounts={accounts} onBusy={setBusy}/>
  </section>;
}

function RuleEditor({sourceId,accounts,onBusy}:{sourceId:number;accounts:BankAccount[];onBusy:(busy:boolean)=>void}) {
  const [rows,setRows]=useState<SalaryRuleInput[]|null>(null);
  const [error,setError]=useState("");
  const [version,setVersion]=useState(0);
  const [loaded,setLoaded]=useState(-1);
  const process=useProcess();
  useEffect(()=>{
    let active=true;
    salaryService.rules(sourceId).then(({data})=>{if(active){setRows(data.map(({destinationAccountId,percentage})=>({destinationAccountId,percentage})));setError("");}})
      .catch(err=>{if(active)setError(err.message);}).finally(()=>{if(active)setLoaded(version);});
    return ()=>{active=false;};
  },[sourceId,version]);
  const loading=loaded!==version;
  const destinations=accounts.filter(account=>account.bankAccountId!==sourceId);
  const total=(rows??[]).reduce((sum,row)=>sum+Math.round(row.percentage*10000),0)/10000;
  const validation=rows?validateRules(sourceId,rows):"";
  function save() {
    if(!rows||validation)return;
    onBusy(true);
    void process.run("Saving allocation rules.",async()=>{
      const {data}=await salaryService.saveRules(sourceId,rows);
      setRows(data.map(({destinationAccountId,percentage})=>({destinationAccountId,percentage})));
      return "Allocation rules saved.";
    }).finally(()=>onBusy(false));
  }
  return <>
    <p className="salary-muted">Assign percentages to owned destination accounts. Unallocated money remains with the receiving account. Changes apply only to future salary payments.</p>
    {error&&<p className="records-error" role="alert">{error} <button className="record-secondary" onClick={()=>setVersion(v=>v+1)}>Retry</button></p>}
    {loading&&<p role="status">Loading rules…</p>}
    {rows&&<form onSubmit={event=>{event.preventDefault();save();}}><fieldset disabled={process.busy||loading||!!error} className="salary-stack">
      {rows.map((row,index)=><div className="salary-rule-row" key={index}>
        <label className="salary-field">Destination account<select required className="record-select" value={row.destinationAccountId} onChange={event=>setRows(current=>current!.map((item,i)=>i===index?{...item,destinationAccountId:Number(event.target.value)}:item))}>
          <option value={0}>Choose account</option><AccountOptions accounts={destinations.filter(a=>a.bankAccountId===row.destinationAccountId||!rows.some(r=>r.destinationAccountId===a.bankAccountId))} groupBySection/>
        </select></label>
        <label className="salary-field">Percentage (%)<input required className="record-select" type="number" min="0.0001" max="100" step="0.0001" value={row.percentage||""} onChange={event=>setRows(current=>current!.map((item,i)=>i===index?{...item,percentage:Number(event.target.value)}:item))}/></label>
        <button type="button" className="record-secondary" onClick={()=>setRows(current=>current!.filter((_,i)=>i!==index))}>Remove</button>
      </div>)}
      {!rows.length&&<p className="records-empty">No rules. Add a destination, or save an empty set to keep all salary unallocated.</p>}
      <div className="salary-rule-progress"><div style={{width:Math.min(100,Math.max(0,total))+"%"}}/></div>
      <div className="records-toolbar"><strong>Allocated: {total.toFixed(4).replace(/\.?0+$/,"")}%</strong><span>Unallocated: {Math.max(0,100-total).toFixed(4).replace(/\.?0+$/,"")}%</span></div>
      {validation&&<p className="records-error" role="alert">{validation}</p>}
      <div className="record-actions"><button type="button" className="record-secondary" disabled={rows.length>=50||rows.length>=destinations.length} onClick={()=>setRows(current=>[...current!,{destinationAccountId:0,percentage:0}])}>+ Add rule</button>
        <button type="submit" className="record-primary" disabled={!!validation}>Save rules</button></div>
    </fieldset></form>}
    <ProcessPopup status={process.status}/>
  </>;
}
