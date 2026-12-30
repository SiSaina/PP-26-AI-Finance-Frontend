/** Contracts for salary payments, allocation plans and actual account transfers. */
export type SalaryRuleInput = { destinationAccountId: number; percentage: number };
export type SalaryAllocationRule = SalaryRuleInput & { salaryAllocationRuleId: number; sourceAccountId: number };
export type SalaryAllocation = SalaryRuleInput & {
  salaryAllocationId: number; salaryPaymentId: number; plannedAmount: number;
  actualSourceAmount: number | null; actualReceivedAmount: number | null;
  actualFee: number | null; accountTransferId: number | null;
};
export type SalaryPayment = {
  salaryPaymentId: number; requestId: string; bankAccountId: number; date: string;
  amount: number; currency: string; description: string | null; allocations: SalaryAllocation[];
};
export type SalaryPaymentRequest = {
  requestId: string; bankAccountId: number; date: string; amount: number;
  description: string | null; existingTransactionId: number | null; affectsBalance: boolean;
};
export type TransferAmountsRequest = {
  requestId: string; date: string; sourceAmount: number; receivedAmount: number;
  feeAmount: number; description: string | null; affectsBalance: boolean;
};
export type AccountTransferRequest = TransferAmountsRequest & {sourceAccountId: number; destinationAccountId: number};
export type AccountTransfer = AccountTransferRequest & {
  accountTransferId: number; sourceCurrency: string; destinationCurrency: string; exchangeRate: number | null;
};
export type SalaryReport = {
  section: "salary"; period: "weekly" | "monthly"; startDate: string; endDate: string;
  payments: SalaryPayment[]; transfers: AccountTransfer[];
};
