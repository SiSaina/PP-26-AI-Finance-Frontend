/** Renders the Reports route and loads its report view and stylesheet. */
import { PageHeader } from "@/components/layout/PageHeader";
import { ReportsView } from "@/features/reports/ReportsView";
import "@/features/reports/reports.css";

export const metadata = { title: "Reports" };

export default function ReportsPage() {
  return <>
    <PageHeader title="Reports"/>
    <ReportsView/>
  </>;
}
