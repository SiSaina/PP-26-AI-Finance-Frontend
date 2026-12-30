/** Builds the cash-flow and spending charts from recorded transactions only. */
import type { ReportPeriod, ReportRow } from "../../reports/utils/reports.ts";

/** Divide the selected month into seven-day groups, truncating the current month at today. */
export function cashFlowGroups(rows: ReportRow[], period: ReportPeriod, today: string) {
  const last = Number((period.end < today ? period.end : today).slice(8, 10));
  if (today < period.start) return [];
  const groups = Array.from({ length: Math.ceil(last / 7) }, (_, index) => ({
    start: index * 7 + 1, end: Math.min(index * 7 + 7, last), income: 0, expenses: 0,
  }));
  for (const row of rows) {
    const date = row.date.slice(0, 10);
    if (row.isTransferPrincipal || date < period.start || date > period.end || date > today) continue;
    const group = groups[Math.floor((Number(date.slice(8, 10)) - 1) / 7)];
    if (!group) continue;
    const cents = Math.round(Math.abs(row.amount) * 100);
    if (row.amount > 0) group.income += cents;
    if (row.amount < 0) group.expenses += cents;
  }
  return groups.map(group => ({...group, income: group.income / 100, expenses: group.expenses / 100}));
}

/** Keep the largest categories visible and combine smaller categories without losing any spending. */
export function chartCategories(groups: { category: string; amount: number }[], limit = 5) {
  if (groups.length <= limit) return groups;
  return [
    ...groups.slice(0, limit - 1),
    {category: "Other categories", amount: groups.slice(limit - 1).reduce((sum, item) => sum + Math.round(item.amount * 100), 0) / 100},
  ];
}

