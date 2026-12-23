/** Visualises real spending shares; the accompanying list gives the precise amounts. */
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { formatAmount } from "@/utils/format";

const palette = ["#bdbdbd", "#777777", "#e9e9e9", "#525252", "#969696"];

export function SpendingChart({groups, currency}: {groups: {category: string; amount: number}[]; currency: string}) {
  const total = groups.reduce((sum, group) => sum + Math.round(group.amount * 100), 0) / 100;
  const segments = groups.map((group, index) => {
    const end = groups.slice(0, index + 1).reduce((sum, item) => sum + Math.round(item.amount * 100), 0) / 100 / total * 100;
    const start = end - group.amount / total * 100;
    return `${palette[index]} ${Math.max(0, start)}% ${index === groups.length - 1 ? 100 : end}%`;
  });
  return <section className="sheet dash-chart-card dash-spending">
    <div className="dash-card-heading"><div><h2>Spending breakdown</h2><p>Expenses by category</p></div><Link href="/reports" aria-label="View reports" className="dash-icon-link"><Icon name="arrow-up-right"/></Link></div>
    {total <= 0 ? <div className="dash-chart-empty"><p>No expenses recorded in this period.</p></div> : <div className="dash-spending-content">
      <div className="dash-donut" style={{background: `conic-gradient(${segments.join(",")})`}}>
        <div><small>Total spent</small><strong>{formatAmount(total)}</strong><small>{currency}</small></div>
      </div>
      <ul className="dash-spending-list">{groups.map((group, index) => <li key={group.category + index}>
        <span className="dash-spending-swatch" style={{background: palette[index]}}/>
        <div><strong>{group.category}</strong><small>{formatAmount(group.amount)} {currency}</small></div>
        <b>{(group.amount / total * 100).toFixed(0)}%</b>
      </li>)}</ul>
    </div>}
  </section>;
}

