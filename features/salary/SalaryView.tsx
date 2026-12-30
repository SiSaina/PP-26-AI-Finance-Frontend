/** Shared salary page shell and navigation; the selected page owns its own actions. */
"use client";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { RequireSession } from "@/context/SessionContext";
import { useSalaryData } from "./hooks/useSalaryData";
import { SalaryOverview } from "./components/SalaryOverview";
import { SalaryRules } from "./components/SalaryRules";
import { SalaryPayments } from "./components/SalaryPayments";
import { SalaryTransfers } from "./components/SalaryTransfers";
import { SalaryReports } from "./components/SalaryReports";

const pages=[
  ["overview","Overview","/salary"],["rules","Allocation rules","/salary/rules"],["payments","Payments","/salary/payments"],
  ["allocations","Planned vs actual","/salary/allocations"],["transfers","Transfers","/salary/transfers"],["reports","Salary reports","/salary/reports"],
] as const;
export type SalaryViewName=typeof pages[number][0];
export function SalaryView({view}:{view:SalaryViewName}) {
  return <RequireSession title="Salary management"><SalaryContent key={view} view={view}/></RequireSession>;
}
function SalaryContent({view}:{view:SalaryViewName}) {
  const {data,error,loading,refresh}=useSalaryData(view!=="rules"&&view!=="reports",view==="allocations"||view==="transfers");
  return <>
    <PageHeader title="Salary management" eyebrow="Personal finance / Salary"><button className="record-secondary" disabled={loading} onClick={refresh}>Refresh</button></PageHeader>
    <div className="salary-page salary-stack">
      <nav className="salary-nav" aria-label="Salary management">{pages.map(([key,label,href])=><Link key={key} href={href} aria-current={key===view?"page":undefined}>{label}</Link>)}</nav>
      {loading&&<p role="status">Loading salary data…</p>}
      {error&&<p role="alert" className="records-error">{error} <button className="record-secondary" onClick={refresh}>Retry</button></p>}
      {data&&!error&&<>
        {view==="overview"&&<SalaryOverview data={data}/>}
        {view==="rules"&&<SalaryRules accounts={data.accounts}/>}
        {view==="payments"&&<SalaryPayments data={data} refresh={refresh} loading={loading}/>}
        {view==="allocations"&&<SalaryTransfers data={data} refresh={refresh} loading={loading} allocations/>}
        {view==="transfers"&&<SalaryTransfers data={data} refresh={refresh} loading={loading}/>}
        {view==="reports"&&<SalaryReports accounts={data.accounts}/>}
      </>}
    </div>
  </>;
}
