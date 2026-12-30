/** Monetary validation and totals for salary plans. Never mixes currencies. */
import type { SalaryPayment, SalaryRuleInput } from "@/models/salary";
import type { BankAccount } from "@/models/bankAccount";
import { formatAmount } from "../../../utils/format.ts";

export const validCurrency = (currency: string | null | undefined) => /^[A-Z]{3}$/.test(currency?.trim().toUpperCase() ?? "");
export function validMoney(value: number, allowZero = false) {
  return Number.isFinite(value) && (allowZero ? value >= 0 : value > 0) &&
    value <= Number.MAX_SAFE_INTEGER / 100 && Number(value.toFixed(2)) === value;
}
export const cents = (amount: number) => Math.round(amount * 100);
export const money = (amount: number, currency: string | null | undefined) => formatAmount(amount) + " " + (currency || "Unspecified currency");
export function currencyOf(account?: BankAccount) { return account?.currency?.trim().toUpperCase() ?? ""; }
export function validateRules(sourceId: number, rules: SalaryRuleInput[]) {
  if (rules.length > 50 || rules.some(rule => !rule.destinationAccountId || rule.destinationAccountId === sourceId ||
    !Number.isFinite(rule.percentage) || rule.percentage <= 0 || rule.percentage > 100 || Number(rule.percentage.toFixed(4)) !== rule.percentage))
    return "Choose a different destination account and a percentage greater than 0 (up to four decimals). Maximum 50 rules.";
  if (new Set(rules.map(rule => rule.destinationAccountId)).size !== rules.length) return "Each destination account can appear only once.";
  if (rules.reduce((sum, rule) => sum + Math.round(rule.percentage * 10000), 0) > 1000000) return "Total percentages cannot exceed 100%.";
  return "";
}

export function paymentTotals(payment: SalaryPayment) {
  const planned = payment.allocations.reduce((sum, row) => sum + cents(row.plannedAmount), 0);
  const actual = payment.allocations.reduce((sum, row) => sum + cents(row.actualSourceAmount ?? 0), 0);
  const fees = payment.allocations.reduce((sum, row) => sum + cents(row.actualFee ?? 0), 0);
  return {planned:planned/100, actual:actual/100, fees:fees/100,
    unallocated:(cents(payment.amount)-planned)/100, remaining:(cents(payment.amount)-actual-fees)/100,
    pending:payment.allocations.filter(row => row.accountTransferId == null).length};
}

export function salaryTotals(payments: SalaryPayment[]) {
  const totals = new Map<string,{currency:string; salary:number; planned:number; actual:number; fees:number; pending:number; count:number}>();
  for (const payment of payments) {
    const total = totals.get(payment.currency) ?? {currency:payment.currency,salary:0,planned:0,actual:0,fees:0,pending:0,count:0};
    const summary = paymentTotals(payment);
    total.salary += cents(payment.amount);
    total.planned += cents(summary.planned);
    total.actual += cents(summary.actual);
    total.fees += cents(summary.fees);
    total.pending += summary.pending;
    total.count++;
    totals.set(payment.currency,total);
  }
  return [...totals.values()].map(t=>({...t,salary:t.salary/100,planned:t.planned/100,actual:t.actual/100,fees:t.fees/100}));
}
