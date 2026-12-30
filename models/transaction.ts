/** Defines transaction data and balance-tracking fields matching the backend. */
import type { BankAccount } from "./bankAccount";
import type { Category } from "./category";

export type Transaction = {
  transactionId: number;
  bankAccountId: number;
  bankAccount: BankAccount | null;
  amount: number;
  /** True when the amount was applied to the saved account balance. */
  affectsBalance: boolean;
  /** Generated salary/transfer rows are managed by their parent record. */
  salaryPaymentId: number | null;
  accountTransferId: number | null;
  isTransferPrincipal: boolean;
  /** ISO 8601 date and time from ASP.NET Core JSON. */
  date: string;
  description: string | null;
  categoryId: number | null;
  category: Category | null;
};
