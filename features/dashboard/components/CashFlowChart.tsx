/** Draws grouped income and expense bars with accessible underlying values. */
import { formatAmount } from "@/utils/format";
import type { cashFlowGroups } from "../utils/dashboard-metrics";

const compact = new Intl.NumberFormat("en-NZ", {notation: "compact", maximumFractionDigits: 1});

export function CashFlowChart({groups, currency}: {groups: ReturnType<typeof cashFlowGroups>; currency: string}) {
  const maximum = Math.max(0, ...groups.flatMap(group => [group.income, group.expenses]));
  const scale = maximum > 0 ? Math.ceil(maximum / 4) * 4 : 0;
  return <section className="sheet dash-chart-card">
    <div className="dash-card-heading"><div><h2>Cash flow</h2><p>Income and expenses by date range · {currency}</p></div></div>
    {scale === 0 ? <div className="dash-chart-empty"><p>No income or expenses recorded in this period.</p></div> : <>
      <div className="dash-chart-legend"><span><i className="dash-income"/>Income</span><span><i className="dash-expense"/>Expenses</span></div>
      <div className="dash-chart" aria-hidden="true">
        <div className="dash-axis">{[1,.75,.5,.25,0].map(ratio => <span key={ratio}>{compact.format(scale * ratio)}</span>)}</div>
        <div className="dash-plot">
          <div className="dash-grid-lines">{[0,1,2,3,4].map(line => <i key={line}/>)}</div>
          <div className="dash-bar-groups" style={{gridTemplateColumns: `repeat(${groups.length}, minmax(0, 1fr))`}}>
            {groups.map(group => <div key={group.start} className="dash-bar-group" title={`Days ${group.start}–${group.end}: Income ${formatAmount(group.income)}, expenses ${formatAmount(group.expenses)} ${currency}`}>
              <div className="dash-bars"><i className="dash-income" style={{height: (group.income / scale * 100) + "%"}}/><i className="dash-expense" style={{height: (group.expenses / scale * 100) + "%"}}/></div>
              <span>{group.start}–{group.end}</span>
            </div>)}
          </div>
        </div>
      </div>
      <details className="dash-chart-details">
        <summary>View chart values</summary>
        <table><thead><tr><th>Days</th><th>Income</th><th>Expenses</th></tr></thead><tbody>{groups.map(group => <tr key={group.start}><td>{group.start}–{group.end}</td><td>{formatAmount(group.income)}</td><td>{formatAmount(group.expenses)}</td></tr>)}</tbody></table>
      </details>
    </>}
  </section>;
}

