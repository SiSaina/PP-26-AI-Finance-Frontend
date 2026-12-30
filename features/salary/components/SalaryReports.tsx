/** Retrieves the selected salary allocation report and downloads its backend PDF. */
"use client";
import { useEffect, useState } from "react";
import { salaryService } from "@/services/salary.service";
import { reportPeriod, shiftDays, shiftPeriod, todayInNewZealand, type ReportMode } from "@/features/reports/utils/reports";
import { formatDate } from "@/utils/format";
import type { BankAccount } from "@/models/bankAccount";
import type { SalaryReport } from "@/models/salary";
import { SalarySummary } from "./SalarySummary";
import { AllocationTable } from "./AllocationTable";
import { TransferTable } from "./SalaryTransfers";
import { ProcessPopup } from "@/components/ui/ProcessPopup";
import { useProcess } from "@/hooks/useProcess";

export function SalaryReports({accounts}:{accounts:BankAccount[]}) {
  const today=todayInNewZealand();
  const [mode,setMode]=useState<ReportMode>("weekly");
  const [anchor,setAnchor]=useState(today);
  const [version,setVersion]=useState(0);
  const period=reportPeriod(mode,anchor);
  const key=mode+":"+period.start;
  const {start,end}=period;
  const [loaded,setLoaded]=useState<{key:string;version:number;report:SalaryReport|null;error:string}|null>(null);
  const process=useProcess();
  useEffect(()=>{
    let active=true;
    salaryService.report(mode,start).then(({data})=>{
      if(data.section!=="salary"||data.period!==mode||data.startDate!==start||data.endDate!==end)throw new Error("Unexpected salary report period.");
      if(active)setLoaded({key,version,report:data,error:""});
    }).catch(err=>{if(active)setLoaded({key,version,report:null,error:err.message});});
    return ()=>{active=false;};
  },[key,mode,start,end,version]);
  const report=loaded?.key===key&&loaded.version===version?loaded.report:null;
  const error=loaded?.key===key&&loaded.version===version?loaded.error:"";
  const loading=loaded?.key!==key||loaded?.version!==version;
  function move(direction:number){
    const next=shiftPeriod(mode,period,direction);
    const safe=next>today?today:next;
    if(safe>="1900-01-01")setAnchor(safe);
  }
  function download() {
    void process.run("Generating salary PDF.",async()=>{
      const {data}=await salaryService.exportReport(mode,start);
      const url=URL.createObjectURL(data),link=document.createElement("a");
      link.href=url;link.download="FinSight-salary-"+mode+"-"+start+".pdf";document.body.appendChild(link);link.click();link.remove();
      window.setTimeout(()=>URL.revokeObjectURL(url),30000);
      return "Salary PDF downloaded.";
    });
  }
  return <>
    <section className="sheet salary-controls">
      <div className="section-tabs" role="group" aria-label="Salary report period">
        <button aria-pressed={mode==="weekly"} onClick={()=>setMode("weekly")}>Weekly</button>
        <button aria-pressed={mode==="monthly"} onClick={()=>setMode("monthly")}>Monthly</button>
      </div>
      <div className="record-actions"><button className="record-secondary" disabled={start<="1900-01-07"} onClick={()=>move(-1)}>Previous</button>
        <label className="salary-field">{mode==="weekly"?"Date in week":"Month"}<input className="record-select" type={mode==="weekly"?"date":"month"} min={mode==="weekly"?"1900-01-01":"1900-01"} max={mode==="weekly"?today:today.slice(0,7)} value={mode==="weekly"?anchor:anchor.slice(0,7)} onChange={event=>{const value=event.target.value;if(value){const next=mode==="weekly"?value:value+"-01";if(next>= "1900-01-01"&&next<=today)setAnchor(next);}}}/></label>
        <button className="record-secondary" disabled={shiftDays(end,1)>today} onClick={()=>move(1)}>Next</button>
        <button className="record-secondary" onClick={()=>setVersion(v=>v+1)} disabled={loading}>Refresh</button>
        <button className="record-primary" onClick={download} disabled={!report||process.busy}>Export PDF</button>
      </div>
    </section>
    <h2 className="salary-heading">{formatDate(start)} – {formatDate(end)}</h2>
    {loading&&<p role="status">Loading selected salary report…</p>}
    {error&&<p role="alert" className="records-error">{error}</p>}
    {report&&<><SalarySummary payments={report.payments}/>
      <AllocationTable payments={report.payments} transfers={report.transfers} accounts={accounts}/>
      <section className="sheet"><h2 className="salary-heading">Transfers linked to these payments</h2><TransferTable accounts={accounts} transfers={report.transfers}/></section>
    </>}
    <ProcessPopup status={process.status}/>
  </>;
}
