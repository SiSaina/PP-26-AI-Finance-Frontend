/** Renders consistent account options inside native selects. */
import { accountOptionLabel } from "@/utils/format";
import { accountSections, sectionLabel, type BankAccount } from "@/models/bankAccount";
import type { ReportAccount } from "@/models/report";

type OptionAccount = ReportAccount & Partial<Pick<BankAccount, "section">>;
export function AccountOptions({ accounts, groupBySection = false }: { accounts: OptionAccount[]; groupBySection?: boolean }) {
  const options = (items: OptionAccount[]) => items.map(account => <option key={account.bankAccountId} value={account.bankAccountId}>
    {accountOptionLabel(account)}
  </option>);
  return <>{groupBySection ? accountSections.map(section => {
    const items = accounts.filter(account => account.section === section);
    return items.length ? <optgroup key={section} label={sectionLabel(section)}>{options(items)}</optgroup> : null;
  }) : options(accounts)}</>;
}
