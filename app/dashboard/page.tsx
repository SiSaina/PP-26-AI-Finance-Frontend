/** Renders the dashboard route and loads its dedicated stylesheet. */
import { Dashboard } from "@/features/dashboard/DashboardView";
import "@/features/dashboard/dashboard.css";

export const metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return <Dashboard/>;
}
