/** Transaction API operations. */
import { request } from "./api-client.ts";
import type { TransactionCreateRequest, TransactionEntryInput, TransactionImportRequest } from "@/models/api";
import type { Transaction } from "@/models/transaction";

function history(id: number) {
  return request<Transaction[]>("/api/transactions?bankAccountId=" + id);
}

export const transactionService = {
  history,
  /** Retrieve and sort transaction history for the supplied owned accounts. */
  async listHistory(ids: number[]) {
    const results = await Promise.all(ids.map(history));
    return results.flatMap(result => result.data).sort((a,b) => b.date.localeCompare(a.date) || b.transactionId - a.transactionId);
  },
  /** Every new manual entry must update the saved account balance. */
  createTransaction: (entry: TransactionEntryInput & { bankAccountId: number }) =>
    request<Transaction>("/api/transactions", "POST", { ...entry, affectsBalance: true } satisfies TransactionCreateRequest),
  /** Update an existing row without changing its account or balance-tracking flag. */
  updateTransaction: (id: number, { date, description, amount, categoryId }: TransactionEntryInput) =>
    request<Transaction | void>("/api/transactions/" + id, "PUT", { date, description, amount, categoryId }),
  /** Every confirmed import row updates the saved balance, regardless of any legacy flags. */
  importTransactions: (bankAccountId: number, transactions: TransactionEntryInput[]) =>
    request<void>("/api/transactions/import", "POST", {
      bankAccountId, affectsBalance: true, transactions: transactions.map(row => ({...row, affectsBalance: true})),
    } satisfies TransactionImportRequest),
  deleteTransaction: (id: number) => request<void>("/api/transactions/" + id, "DELETE"),
};
