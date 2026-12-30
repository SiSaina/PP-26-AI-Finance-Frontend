/** Owns report filters, period navigation and computed account summaries. */
"use client";

import { useEffect, useState } from "react";
import { reportService } from "@/services/report.service";
import type { AccountSection } from "@/models/bankAccount";
import type { FinancialReportResponse, ReportEntry } from "@/models/report";
import { reportPeriod, latestSunday, todayInNewZealand, reportRows, reportTotals, monthlyExpenses, type ReportMode } from "../utils/reports";

export function useReport(section: AccountSection) {
  const [mode, setMode] = useState<ReportMode>("weekly");
  const [weeklyAnchor, setWeeklyAnchor] = useState<string | null>(null);
  const [monthlyAnchor, setMonthlyAnchor] = useState<string | null>(null);
  const [selectedAccountId, setAccountId] = useState(0);
  const today = todayInNewZealand();
  const period = reportPeriod(mode, mode === "weekly" ? weeklyAnchor ?? latestSunday(today) : monthlyAnchor ?? today);
  const currentPeriod = reportPeriod(mode, today);
  const partial = period.end >= today;
  const [version, setVersion] = useState(0);
  const [loaded, setLoaded] = useState<{key: string; version: number; data: FinancialReportResponse | null; error: string} | null>(null);
  const key = section + ":" + mode + ":" + period.start;
  const start = period.start;
  const end = period.end;

  useEffect(() => {
    let active = true;
    reportService.getReport(section, mode, start).then(({data}) => {
      if (data.section !== section || data.period !== mode || data.startDate !== start || data.endDate !== end)
        throw new Error("The backend returned a different report section or period. Please refresh.");
      if (active) setLoaded({key, version, data, error:""});
    }).catch(err => {
      if (active) setLoaded(previous => ({key, version, data:previous?.key === key ? previous.data : null,
        error:err instanceof Error ? err.message : "Unable to load the report."}));
    });
    return () => { active = false; };
  }, [key, section, mode, start, end, version]);

  const data = loaded?.key === key ? loaded.data : null;
  const error = loaded?.key === key ? loaded.error : "";
  const loading = loaded?.key !== key || loaded.version !== version;
  const refresh = () => setVersion(v => v + 1);
  const accountId = data?.accounts.some(account => account.bankAccountId === selectedAccountId) ? selectedAccountId : 0;
  function changePeriod(anchor: string) {
    if (!anchor) return;
    if (mode === "weekly") setWeeklyAnchor(anchor);
    else setMonthlyAnchor(anchor);
  }

  const entries: ReportEntry[] = (data?.transactions ?? []).map(row => ({...row, category:row.category ? {name:row.category} : null}));
  const rows = data ? reportRows(entries, data.accounts, period, today, accountId) : [];
  const totals = data ? reportTotals(rows, data.accounts, accountId) : [];
  const expenseSummaries = mode === "monthly" ? totals.map(total => ({...total, groups:monthlyExpenses(rows,total.currency)})) : [];
  const canExport = !!data?.accounts.length && !loading && !error;

  return { mode, setMode, accountId, setAccountId, data, error, loading, refresh, today, period,
    currentPeriod, partial, changePeriod, setWeeklyAnchor, rows, totals, expenseSummaries, canExport };
}
