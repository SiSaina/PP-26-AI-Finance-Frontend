/** Reads and downloads authenticated, section-specific financial reports. */
import { request } from "./api-client.ts";
import type { AccountSection } from "@/models/bankAccount";
import type { ReportMode } from "@/features/reports/utils/reports";
import type { FinancialReportResponse } from "@/models/report";

export const reportService = {
  getReport: (section: AccountSection, period: ReportMode, date: string) =>
    request<FinancialReportResponse>("/api/reports?" + new URLSearchParams({section, period, date})),
  exportPdf: (section: AccountSection, period: ReportMode, date: string) =>
    request<Blob>("/api/reports/export?" + new URLSearchParams({section, period, date}), "GET", undefined, "pdf"),
};
