/** Account API operations. */
import { request } from "./api-client.ts";
import type { BankAccountRequest } from "@/models/api";
import type { BankAccount } from "@/models/bankAccount";

export const accountService = {
  accounts: () => request<BankAccount[]>("/api/accounts"),
  account: (id: number) => request<BankAccount>("/api/accounts/" + id),
  create: (account: BankAccountRequest) => request<BankAccount>("/api/accounts", "POST", account),
  update: (id: number, account: BankAccountRequest) => request<BankAccount>("/api/accounts/" + id, "PUT", account),
  remove: (id: number) => request<void>("/api/accounts/" + id, "DELETE"),
};
