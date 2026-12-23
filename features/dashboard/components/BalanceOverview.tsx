/** Shows the saved account balance beside selected-period income, expenses and net cash flow. */
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { formatAmount } from "@/utils/format";

type Summary = {currency: string; balance: number; income: number; expenses: number; net: number};

export function BalanceOverview({total, count}: {total: Summary; count: number}) {
  return <div className="dash-overview">
    <section className="sheet dash-balance-card">
      <div className="dash-balance-top"><span>Current balance</span><Link href="/accounts" aria-label="View bank accounts"><Icon name="arrow-up-right"/></Link></div>
      <div className="dash-balance-main"><small>{total.currency}</small><strong>{formatAmount(total.balance)}</strong><p>Across {count} {count === 1 ? "bank account" : "bank accounts"}</p></div>
      <div className="dash-balance-bottom"><span><Icon name="wallet" width={17} height={17}/> Saved account balances</span><Link href="/accounts">View accounts</Link></div>
    </section>
    <div className="dash-stat-grid">
      <Metric label="Income" value={total.income} currency={total.currency} icon="arrow-down-left"/>
      <Metric label="Expenses" value={total.expenses} currency={total.currency} icon="arrow-up-right"/>
      <Metric label="Net cash flow" value={total.net} currency={total.currency} icon="transfer" signed/>
    </div>
  </div>;
}

function Metric({label, value, currency, icon, signed = false}: {label: string; value: number; currency: string; icon: "arrow-down-left" | "arrow-up-right" | "transfer"; signed?: boolean}) {
  return <section className="sheet dash-metric">
    <div><span>{label}</span><span className="dash-metric-icon"><Icon name={icon}/></span></div>
    <strong>{signed && value > 0 ? "+" : ""}{formatAmount(value)}</strong>
    <small>{currency}</small>
  </section>;
}

