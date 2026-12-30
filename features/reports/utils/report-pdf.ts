/** Opens the report's browser print dialog with a suitable PDF filename. */
import { REPORT_FILE_PREFIX } from "../../../config/brand.ts";
import type { ReportMode, ReportPeriod } from "@/features/reports/utils/reports";
import type { AccountSection } from "@/models/bankAccount";

/** Suggested name for the browser's Save as PDF dialog, excluding the extension. */
export function reportPdfTitle(mode: ReportMode, period: ReportPeriod, section?: AccountSection) {
  const prefix = REPORT_FILE_PREFIX + (section ? "-" + section : "");
  return mode === "weekly"
    ? `${prefix}-weekly-${period.start}-to-${period.end}`
    : `${prefix}-monthly-${period.start.slice(0,7)}`;
}

/** Open the native print dialog; the browser controls saving and cancellation. */
export function exportReportPdf(mode: ReportMode, period: ReportPeriod, section?: AccountSection) {
  const previousTitle = document.title;
  document.title = reportPdfTitle(mode, period, section);
  try {
    window.print();
  } finally {
    document.title = previousTitle;
  }
}
