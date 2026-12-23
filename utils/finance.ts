/** Calculates the dashboard's balances and spending summaries from real financial data. */
import type { BankAccount } from "@/models/bankAccount";
import type { ReportRow } from "@/features/reports/utils/reports";

function accountCurrency(account: BankAccount) {
  return account.currency?.trim().toUpperCase() || "Unspecified currency";
}

/** Current saved balances, grouped by currency rather than adding incompatible amounts. */
export function accountBalances(accounts: BankAccount[]) {
  const totals = new Map<string, {currency: string; balance: number; count: number}>();
  for (const account of accounts) {
    const currency = accountCurrency(account);
    const total = totals.get(currency) ?? {currency, balance: 0, count: 0};
    total.balance += Math.round(account.balance * 100);
    total.count++;
    totals.set(currency, total);
  }
  return [...totals.values()].map(total => ({...total, balance: total.balance / 100}));
}

/** Group saved negative transactions by recorded category and currency. */
export function spendingByCategory(rows: ReportRow[], currency: string) {
  const groups = new Map<string, number>();
  for (const row of rows) {
    if (row.currency !== currency || row.amount >= 0) continue;
    const category = row.category?.name || "Uncategorised";
    groups.set(category, (groups.get(category) ?? 0) + Math.round(-row.amount * 100));
  }
  return [...groups].map(([category, cents]) => ({category, amount: cents / 100}))
    .sort((a,b) => b.amount - a.amount || a.category.localeCompare(b.category));
}
