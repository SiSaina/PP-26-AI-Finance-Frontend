/** Formats money, dates and account labels consistently across FinSight AI. */
import type { BankAccount } from "@/models/bankAccount";

type AccountIdentity = Pick<BankAccount, "bankAccountId" | "accountName"> & Partial<Pick<BankAccount, "accountNumber">>;

/** Prefer the user-defined name, then the account number, then the stable ID. */
export function accountLabel(account: AccountIdentity) {
  return account.accountName?.trim() || account.accountNumber?.trim() || "Account #" + account.bankAccountId;
}

/** Keep the number visible when a name is present, and always show a stable identifier. */
export function accountReference(account: AccountIdentity) {
  const name = account.accountName?.trim();
  const number = account.accountNumber?.trim();
  const id = "Account #" + account.bankAccountId;
  return name && number && name !== number ? number + " | " + id : id;
}

/** A compact description for account rows and selectors. Missing metadata is harmless. */
export function accountMetadata(account: Pick<BankAccount, "bankName" | "accountType">) {
  return [account.bankName?.trim(), account.accountType?.trim()].filter(Boolean).join(" | ");
}

/** Disambiguate multiple accounts with the same name in selectors. */
export function accountOptionLabel(account: AccountIdentity & Pick<BankAccount, "bankName" | "accountType" | "currency">) {
  const name = accountLabel(account);
  const ref = accountReference(account);
  return [name, accountMetadata(account), name === ref ? "" : ref].filter(Boolean).join(" | ") + (account.currency ? " (" + account.currency + ")" : "");
}

export function formatAmount(value: number) {
  return value.toLocaleString("en-NZ", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-NZ", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" })
    .format(new Date(value.slice(0, 10) + "T00:00:00Z"));
}
