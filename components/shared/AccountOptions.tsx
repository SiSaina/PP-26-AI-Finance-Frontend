/** Renders consistent account options inside native selects. */
import type { BankAccount } from "@/models/bankAccount";

export function AccountOptions({ accounts, compact = false }: { accounts: BankAccount[]; compact?: boolean }) {
  return <>{accounts.map(account => <option key={account.bankAccountId} value={account.bankAccountId}>
    {compact ? account.accountNumber ?? "#" + account.bankAccountId : "#" + account.bankAccountId + " · " + (account.accountNumber || "Unnamed")} {account.currency}
  </option>)}</>;
}
