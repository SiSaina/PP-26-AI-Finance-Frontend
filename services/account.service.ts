/** Account API operations. */
import { request } from "./api-client.ts";
import type { BankAccountRequest } from "@/models/api";
import type { AccountSection, BankAccount } from "@/models/bankAccount";

export const accountService = {
  accounts: (section?: AccountSection) => request<BankAccount[]>("/api/accounts" + (section ? "?section=" + section : "")),
  account: (id: number) => request<BankAccount>("/api/accounts/" + id),
  create: (account: BankAccountRequest) => request<BankAccount>("/api/accounts", "POST", account),
  update: (id: number, account: BankAccountRequest) => request<BankAccount>("/api/accounts/" + id, "PUT", account),
  updateSection: (id: number, section: AccountSection) => request<BankAccount>("/api/accounts/" + id + "/section", "PUT", {section}),
  remove: (id: number) => request<void>("/api/accounts/" + id, "DELETE"),
};
