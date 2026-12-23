/** Editable extracted transactions, selection and import confirmation. */
"use client";

import { CategoryOptions } from "@/components/shared/CategoryOptions";
import type { StatementScan } from "../hooks/useStatementScan";

export function TransactionReview({ state }: { state: StatementScan }) {
  const { result, account, rows, count, importOrder, categories, selectAll, edit, removeRow, importSelected } = state;
  return <section className="sheet scan-review">
        <h2>2. Review transactions</h2>
        {!result && <p>Scanned transactions will appear here. Only the rows you select and import will be saved as transactions.</p>}
        {result && <>
          {result.warnings.map((warning, i) => <p key={i}>{warning}</p>)}
          {result.detectedCurrency && account?.currency && result.detectedCurrency !== account.currency &&
            <strong role="alert">The screenshot shows {result.detectedCurrency}. This account uses {account.currency}. Amounts will not be converted.</strong>}
          {rows.length === 0 ? <p>No transactions to review. Discard this review to scan another screenshot.</p> : <>
            <p>Check dates and amounts. Use negative values for spending and positive values for deposits. Importing will automatically update the account balance for every selected transaction. Do not import amounts already included in the saved balance.</p>
            <div className="scan-actions">
              <label><input type="checkbox" checked={count === rows.length} onChange={e => selectAll(e.target.checked)}/> Select all</label>
              <span>{count} of {rows.length} selected</span>
            </div>
            {rows.map(row => <div className="scan-row" key={row.id}>
              <div className="scan-actions">
                <label><input type="checkbox" checked={row.selected} onChange={e => edit(row.id, {selected: e.target.checked})}/> Row {row.id + 1}{row.selected && " (import #" + importOrder.get(row.id) + ")"}</label>
                <button aria-label={"Remove row " + (row.id + 1)} onClick={() => removeRow(row.id)}>Remove</button>
              </div>
              <label>Date<input type="date" value={row.date} onChange={e => edit(row.id, {date:e.target.value})}/></label>
              <label>Amount {account?.currency}<input type="number" step="0.01" placeholder="Enter amount" value={row.amount} onChange={e => edit(row.id, {amount:e.target.value})}/></label>
              <label>Description<input value={row.description} onChange={e => edit(row.id, {description:e.target.value})}/></label>
              <label>Category<select value={row.categoryId ?? ""} onChange={e => edit(row.id, {categoryId:Number(e.target.value) || null})}>
                <option value="">Uncategorised</option>
                <CategoryOptions categories={categories}/>
              </select></label>
              {row.suggestion && <small>{row.source === "rule" ? "Matching rule" : row.source === "ai" ? "AI suggestion" : "Auto-detected category"} · {row.suggestion}</small>}
            </div>)}
            <button className="scan-primary" disabled={!count} onClick={importSelected}>Import selected ({count})</button>
          </>}
        </>}
      </section>;
}
