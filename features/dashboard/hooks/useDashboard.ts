/** Owns dashboard filters and derives the selected currency's financial summary. */
"use client";

import { useState } from "react";
import { useFinancialData } from "@/hooks/useFinancialData";
import { accountBalances, spendingByCategory } from "@/utils/finance";
import { reportPeriod, reportRows, reportTotals, todayInNewZealand } from "@/features/reports/utils/reports";
import { cashFlowGroups, chartCategories } from "../utils/dashboard-metrics";

export function useDashboard() {
  const {data, error, loading, refresh} = useFinancialData("everyday");
  const today = todayInNewZealand();
  const [monthChoice, setMonth] = useState("");
  const [currencyChoice, setCurrency] = useState("");
  const month = monthChoice && monthChoice <= today.slice(0, 7) ? monthChoice : today.slice(0, 7);
  const period = reportPeriod("monthly", month + "-01");
  const balances = accountBalances(data?.accounts ?? []);
  const currency = balances.some(balance => balance.currency === currencyChoice) ? currencyChoice : balances[0]?.currency ?? "";
  const accounts = (data?.accounts ?? []).filter(account => (account.currency?.trim().toUpperCase() || "Unspecified currency") === currency);
  const rows = reportRows(data?.transactions ?? [], accounts, period, today);
  const total = reportTotals(rows, accounts)[0];
  const recent = rows.slice(0, 5);
  const cashFlow = cashFlowGroups(rows, period, today);
  const spending = chartCategories(spendingByCategory(rows, currency));
  return {data, error, loading, refresh, today, month, setMonth, period, balances, currency, setCurrency, accounts, rows, total, recent, cashFlow, spending};
}

