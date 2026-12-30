/** Authenticated API calls for salary plans, transfers and reports. */
import { request } from "./api-client.ts";
import type { SalaryAllocationRule, SalaryRuleInput, SalaryPayment, SalaryPaymentRequest, TransferAmountsRequest, AccountTransfer, AccountTransferRequest, SalaryReport } from "@/models/salary";
import type { ReportMode } from "@/features/reports/utils/reports";

export const salaryService = {
  rules: (sourceAccountId: number) => request<SalaryAllocationRule[]>("/api/salary/rules/" + sourceAccountId),
  saveRules: (sourceAccountId: number, rules: SalaryRuleInput[]) =>
    request<SalaryAllocationRule[]>("/api/salary/rules/" + sourceAccountId, "PUT", {rules}),
  payments: () => request<SalaryPayment[]>("/api/salary/payments"),
  payment: (id: number) => request<SalaryPayment>("/api/salary/payments/" + id),
  createPayment: (body: SalaryPaymentRequest) => request<SalaryPayment>("/api/salary/payments", "POST", body),
  confirmAllocation: (id: number, body: TransferAmountsRequest) =>
    request<AccountTransfer>("/api/salary/allocations/" + id + "/confirm", "POST", body),
  transfers: () => request<AccountTransfer[]>("/api/transfers"),
  createTransfer: (body: AccountTransferRequest) => request<AccountTransfer>("/api/transfers", "POST", body),
  report: (period: ReportMode, date: string) => request<SalaryReport>("/api/salary/report?" + new URLSearchParams({period,date})),
  exportReport: (period: ReportMode, date: string) =>
    request<Blob>("/api/salary/report/export?" + new URLSearchParams({period,date}), "GET", undefined, "pdf"),
};
