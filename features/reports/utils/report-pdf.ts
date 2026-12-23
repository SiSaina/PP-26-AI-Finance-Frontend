/** Opens the report's browser print dialog with a suitable PDF filename. */
import { REPORT_FILE_PREFIX } from "../../../config/brand.ts";
import type { ReportMode, ReportPeriod } from "@/features/reports/utils/reports";

/** Suggested name for the browser's Save as PDF dialog, excluding the extension. */
export function reportPdfTitle(mode: ReportMode, period: ReportPeriod) {
  return mode === "weekly"
    ? `${REPORT_FILE_PREFIX}-weekly-${period.start}-to-${period.end}`
    : `${REPORT_FILE_PREFIX}-monthly-${period.start.slice(0,7)}`;
}

/** Open the native print dialog; the browser controls saving and cancellation. */
export function exportReportPdf(mode: ReportMode, period: ReportPeriod) {
  const previousTitle = document.title;
  document.title = reportPdfTitle(mode, period);
  try {
    window.print();
  } finally {
    document.title = previousTitle;
  }
}
