/** Calculates reporting periods, filters transactions and groups real financial totals. */
import type { ReportAccount, ReportEntry } from "@/models/report";

export type ReportMode = "weekly" | "monthly";
export type ReportPeriod = { start: string; end: string };

const day = (value: string) => new Date(value + "T00:00:00Z");
const iso = (value: Date) => value.toISOString().slice(0, 10);

/** Calendar calculations use date-only values so daylight saving does not move transaction dates. */
export function todayInNewZealand(now = new Date()) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Pacific/Auckland", year: "numeric", month: "2-digit", day: "2-digit",
  }).formatToParts(now);
  const part = (type: string) => parts.find(p => p.type === type)!.value;
  return part("year") + "-" + part("month") + "-" + part("day");
}

export function shiftDays(date: string, count: number) {
  const value = day(date);
  value.setUTCDate(value.getUTCDate() + count);
  return iso(value);
}

/** Monday through Sunday, or the first through last day of a calendar month. */
export function reportPeriod(mode: ReportMode, anchor: string): ReportPeriod {
  const date = day(anchor);
  if (mode === "weekly") {
    const end = shiftDays(anchor, (7 - date.getUTCDay()) % 7);
    return { start: shiftDays(end, -6), end };
  }
  const start = anchor.slice(0, 7) + "-01";
  const next = day(start);
  next.setUTCMonth(next.getUTCMonth() + 1);
  return { start, end: shiftDays(iso(next), -1) };
}

export function latestSunday(today: string) {
  return shiftDays(today, -day(today).getUTCDay());
}

export function shiftPeriod(mode: ReportMode, period: ReportPeriod, direction: number) {
  if (mode === "weekly") return shiftDays(period.end, direction * 7);
  const date = day(period.start);
  date.setUTCMonth(date.getUTCMonth() + direction);
  return iso(date);
}

export type ReportRow = ReportEntry & { account: ReportAccount; currency: string };

/** Retain only dates in the period and owned accounts included in the report. */
export function reportRows(transactions: ReportEntry[], accounts: ReportAccount[], period: ReportPeriod, today: string, accountId = 0): ReportRow[] {
  const lookup = new Map(accounts.map(account => [account.bankAccountId, account]));
  return transactions.flatMap(transaction => {
    const account = lookup.get(transaction.bankAccountId);
    const date = transaction.date.slice(0, 10);
    if (!account || (accountId && accountId !== transaction.bankAccountId) || date < period.start || date > period.end || date > today) return [];
    return [{ ...transaction, account, currency: account.currency?.trim().toUpperCase() || "Unspecified currency" }];
  }).sort((a,b) => b.date.localeCompare(a.date) || b.transactionId - a.transactionId);
}

/** Sum current saved account balances and period cash flow separately by currency. */
export function reportTotals(rows: ReportRow[], accounts: ReportAccount[], accountId = 0) {
  const totals = new Map<string, { currency: string; balance: number; income: number; expenses: number }>();
  for (const account of accounts) {
    if (accountId && account.bankAccountId !== accountId) continue;
    const currency = account.currency?.trim().toUpperCase() || "Unspecified currency";
    const total = totals.get(currency) ?? { currency, balance: 0, income: 0, expenses: 0 };
    total.balance += Math.round(account.balance * 100);
    totals.set(currency, total);
  }
  for (const row of rows) {
    const total = totals.get(row.currency);
    if (!total || row.isTransferPrincipal || (accountId && row.bankAccountId !== accountId)) continue;
    const cents = Math.round(Math.abs(row.amount) * 100);
    if (row.amount > 0) total.income += cents;
    if (row.amount < 0) total.expenses += cents;
  }
  return [...totals.values()].map(t => ({
    currency: t.currency, balance: t.balance / 100, income: t.income / 100, expenses: t.expenses / 100, net: (t.income - t.expenses) / 100,
  }));
}

export const expenseGroups = ["Everyday expenses", "Rent", "Electricity", "Other bills", "Other expenses"] as const;
export type ExpenseGroup = typeof expenseGroups[number];

/** Group by category. Use descriptions only to identify rent and power in broad/uncategorised categories. */
export function expenseGroup(row: ReportEntry): ExpenseGroup {
  const category = row.category?.name.trim().toLowerCase().replace(/[_-]/g, " ") ?? "";
  const description = row.description?.toLowerCase() ?? "";
  if (/\brent\b/.test(category)) return "Rent";
  if (/\b(electricity|power|electric)\b/.test(category)) return "Electricity";
  if (/\b(grocery|groceries|supermarket|dining|food|restaurant|cafe|coffee|takeaway|transport|fuel|parking|shopping|daily|household|entertainment)\b/.test(category)) return "Everyday expenses";
  if (!category || /^(other|uncategorised|uncategorized|housing|utilities|bills)$/.test(category)) {
    if (/\brent\b/.test(description)) return "Rent";
    if (/\b(electricity|power bill|electric bill)\b/.test(description)) return "Electricity";
  }
  if (/\b(utilities|utility|bills?|subscriptions?|insurance|internet|phone|water|gas|rates|mortgage)\b/.test(category)) return "Other bills";
  return "Other expenses";
}

/** Every debit belongs to exactly one expense group; keep the source rows for drill-down. */
export function monthlyExpenses(rows: ReportRow[], currency: string) {
  return expenseGroups.map(name => {
    const transactions = rows.filter(row => !row.isTransferPrincipal && row.currency === currency && row.amount < 0 && expenseGroup(row) === name);
    const categories = new Map<string, number>();
    let cents = 0;
    for (const row of transactions) {
      const value = Math.round(-row.amount * 100);
      const category = row.category?.name || "Uncategorised";
      cents += value;
      categories.set(category, (categories.get(category) ?? 0) + value);
    }
    return {
      name, total: cents / 100, transactions,
      categories: [...categories].map(([name, value]) => ({ name, total: value / 100 })).sort((a,b) => b.total - a.total),
    };
  });
}
