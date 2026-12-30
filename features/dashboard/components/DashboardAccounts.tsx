/** Displays each account's current saved balance in the chosen currency. */
import Link from "next/link";
import type { BankAccount } from "@/models/bankAccount";
import { Icon } from "@/components/ui/Icon";
import { accountLabel, accountMetadata, accountReference, formatAmount } from "@/utils/format";

export function DashboardAccounts({accounts}: {accounts: BankAccount[]}) {
  return <section className="sheet dash-accounts">
    <div className="dash-card-heading"><div><h2>Bank accounts</h2><p>Current balances</p></div><Link href="/accounts" className="dash-icon-link" aria-label="Manage bank accounts"><Icon name="arrow-up-right"/></Link></div>
    <div className="dash-account-list">{accounts.map(account => <Link href={"/transactions?section=" + account.section + "&account=" + account.bankAccountId} key={account.bankAccountId} className="dash-account">
      <span className="dash-account-icon"><Icon name="wallet"/></span>
      <span className="dash-account-name"><strong>{accountLabel(account)}</strong>{accountMetadata(account) && <small>{accountMetadata(account)}</small>}<small>{accountReference(account)}</small></span>
      <span className="dash-account-value"><strong>{formatAmount(account.balance)}</strong><small>{account.currency || "Unspecified"}</small></span>
    </Link>)}</div>
  </section>;
}

