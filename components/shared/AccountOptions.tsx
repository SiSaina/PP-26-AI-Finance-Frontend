/** Renders consistent account options inside native selects. */
import { accountOptionLabel } from "@/utils/format";
import type { BankAccount } from "@/models/bankAccount";

export function AccountOptions({ accounts }: { accounts: BankAccount[] }) {
  return <>{accounts.map(account => <option key={account.bankAccountId} value={account.bankAccountId}>
    {accountOptionLabel(account)}
  </option>)}</>;
}
