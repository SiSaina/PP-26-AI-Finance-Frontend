/** Read-only financial report DTOs returned by GET /api/reports. */
import type { AccountSection, BankAccount } from "./bankAccount";
import type { Transaction } from "./transaction";

export type ReportAccount = Pick<BankAccount, "bankAccountId" | "accountName" | "bankName" | "accountType" | "currency" | "balance"> &
  Partial<Pick<BankAccount, "accountNumber">>;

export type ReportTransaction = Pick<Transaction, "bankAccountId" | "transactionId" | "date" | "amount" | "description" | "isTransferPrincipal"> & {category: string | null};
export type ReportCurrency = {
  currency: string; currentBalance: number; income: number; expenses: number;
  netCashFlow: number; transactionCount: number; spendingByCategory: Record<string, number>;
  transfersIn: number; transfersOut: number;
};
export type FinancialReportResponse = {
  section: AccountSection; period: "weekly" | "monthly"; startDate: string; endDate: string; throughDate: string;
  accounts: ReportAccount[]; transactions: ReportTransaction[]; currencyTotals: ReportCurrency[];
};

/** Only fields needed for read-only reports; no invented balance-tracking flags or category IDs. */
export type ReportEntry = Omit<ReportTransaction, "category"> & {category: {name: string} | null};
