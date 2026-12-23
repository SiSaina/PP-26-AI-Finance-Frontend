/** Owns report filters, period navigation and computed account summaries. */
"use client";

import { useState } from "react";
import { useFinancialData } from "@/hooks/useFinancialData";
import { reportPeriod, latestSunday, todayInNewZealand, reportRows, reportTotals, monthlyExpenses, type ReportMode } from "../utils/reports";

export function useReport() {
  const [mode, setMode] = useState<ReportMode>("weekly");
  const [weeklyAnchor, setWeeklyAnchor] = useState<string | null>(null);
  const [monthlyAnchor, setMonthlyAnchor] = useState<string | null>(null);
  const [selectedAccountId, setAccountId] = useState(0);
  const { data, error, loading, refresh } = useFinancialData();
  const accountId = data?.accounts.some(account => account.bankAccountId === selectedAccountId) ? selectedAccountId : 0;
  const today = todayInNewZealand();
  const period = reportPeriod(mode, mode === "weekly" ? weeklyAnchor ?? latestSunday(today) : monthlyAnchor ?? today);
  const currentPeriod = reportPeriod(mode, today);
  const partial = period.end >= today;
  function changePeriod(anchor: string) {
    if (!anchor) return;
    if (mode === "weekly") setWeeklyAnchor(anchor);
    else setMonthlyAnchor(anchor);
  }

  const rows = data ? reportRows(data.transactions, data.accounts, period, today, accountId) : [];
  const totals = data ? reportTotals(rows, data.accounts, accountId) : [];
  const expenseSummaries = mode === "monthly" ? totals.map(total => ({...total, groups:monthlyExpenses(rows,total.currency)})) : [];
  const canExport = !!data?.accounts.length && !loading && !error;

  return { mode, setMode, accountId, setAccountId, data, error, loading, refresh, today, period,
    currentPeriod, partial, changePeriod, setWeeklyAnchor, rows, totals, expenseSummaries, canExport };
}
