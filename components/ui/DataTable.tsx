/** Responsive wrapper for FinSight AI's accessible native data tables. */
import type { ReactNode } from "react";

export function DataTable({ children }: { children: ReactNode }) {
  return <div className="records-table-wrap"><table className="records-table">{children}</table></div>;
}
