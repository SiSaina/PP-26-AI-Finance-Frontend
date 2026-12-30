/** Combines every extracted transaction in one editable table with a single import confirmation. */
"use client";

import { useState } from "react";
import { CategoryOptions } from "@/components/shared/CategoryOptions";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { DataTable } from "@/components/ui/DataTable";
import type { StatementScan } from "../hooks/useStatementScan";

export function TransactionReview({ state }: { state: StatementScan }) {
  const { result, account, rows, count, importOrder, categories, selectAll, edit, removeRow, importSelected, importMode, setImportMode, busy } = state;
  const [confirming, setConfirming] = useState(false);
  const mismatches = result?.images.filter(image => image.detectedCurrency && account?.currency && image.detectedCurrency.toUpperCase() !== account.currency.toUpperCase()) ?? [];
  const duplicateCount = rows.filter(row => row.possibleDuplicate).length;
  return <section className="sheet scan-review">
    <h2>2. Review all transactions</h2>
    {!result && <p>Extracted transactions from every screenshot will appear together here. Only selected rows will be imported.</p>}
    {result && <>
      <p>{result.images.length} screenshot(s) scanned. {rows.length} transaction(s) remaining for review.</p>
      {result.warnings.map((warning, i) => <p key={i}>{warning}</p>)}
      {mismatches.map(image => <strong key={image.imageId} role="alert">Screenshot {image.imageNumber} shows {image.detectedCurrency}. This account uses {account?.currency}. Amounts will not be converted.</strong>)}
      {rows.length === 0 ? <p>No transactions to review. Discard this review to scan another batch.</p> : <>
        <p>Check dates, amounts and categories before selecting the rows to save. Negative values are expenses; positive values are deposits.</p>
        {duplicateCount > 0 && <p role="status">{duplicateCount} possible duplicate(s) flagged. Review overlapping screenshots and select only the correct copy.</p>}
        <div className="scan-actions">
          <label><input type="checkbox" checked={count === rows.length} onChange={e => selectAll(e.target.checked)}/> Select all</label>
          <span>{count} of {rows.length} selected</span>
        </div>
        <DataTable>
          <thead><tr><th scope="col">Select</th><th scope="col">Source</th><th scope="col">Date</th><th scope="col">Description</th><th scope="col">Amount {account?.currency}</th><th scope="col">Category</th><th scope="col">Actions</th></tr></thead>
          <tbody>{rows.map(row => {
            const rowName = "row " + (row.id + 1);
            return <tr key={row.id} className={row.possibleDuplicate ? "scan-duplicate" : undefined}>
              <td><input type="checkbox" aria-label={"Select " + rowName} checked={row.selected} onChange={e => edit(row.id, {selected: e.target.checked})}/>
                {row.selected && <small>Import #{importOrder.get(row.id)}</small>}</td>
              <td className="scan-source-cell"><strong>Screenshot {row.imageNumber ?? "?"}</strong><small>Row {row.id + 1}</small>
                {row.possibleDuplicate && <small className="scan-duplicate-label">Possible duplicate</small>}</td>
              <td><input aria-label={"Date for " + rowName} type="date" value={row.date} onChange={e => edit(row.id, {date:e.target.value})}/></td>
              <td><input aria-label={"Description for " + rowName} className="scan-description" value={row.description} onChange={e => edit(row.id, {description:e.target.value})}/></td>
              <td><input aria-label={"Amount for " + rowName} type="number" step="0.01" placeholder="Enter amount" value={row.amount} onChange={e => edit(row.id, {amount:e.target.value})}/></td>
              <td><select aria-label={"Category for " + rowName} value={row.categoryId ?? ""} onChange={e => edit(row.id, {categoryId:Number(e.target.value) || null})}>
                <option value="">Uncategorised</option><CategoryOptions categories={categories}/>
              </select>
                {row.suggestion && <small>{row.source === "rule" ? "Matching rule" : row.source === "ai" ? "AI suggestion" : "Auto-detected category"} - {row.suggestion}</small>}</td>
              <td><button type="button" aria-label={"Remove " + rowName} onClick={() => removeRow(row.id)}>Remove</button></td>
            </tr>;
          })}</tbody>
        </DataTable>
        <fieldset className="scan-import-mode">
          <legend>Choose import type</legend>
          <label className="scan-mode-option">
            <input type="radio" name="statement-import-mode" checked={importMode === "new"} onChange={() => setImportMode("new")}/>
            <span><strong>Import new transactions</strong><small>Save transactions and update the balance. Use when these amounts are not already reflected in the saved bank balance.</small></span>
          </label>
          <label className="scan-mode-option">
            <input type="radio" name="statement-import-mode" checked={importMode === "historical"} onChange={() => setImportMode("historical")}/>
            <span><strong>Import historical transactions</strong><small>Save transactions for history and reports only. Use when your saved balance already includes these amounts.</small></span>
          </label>
          <p>All selected rows use the same import type. Import new and historical batches separately.</p>
        </fieldset>
        <button type="button" className="scan-primary" disabled={!count || !importMode || !!busy || count > 1000} onClick={() => setConfirming(true)}>Import selected ({count})</button>
        {count > 1000 && <p role="alert">Select no more than 1,000 transactions per import.</p>}
        {confirming && <ConfirmDialog title="Confirm combined import" confirmLabel="Confirm import" busy={!!busy} onClose={() => setConfirming(false)} onConfirm={() => {
          setConfirming(false);
          void importSelected();
        }}>
          <p>Save {count} selected transaction(s) from this combined review?</p>
          <p>{importMode === "historical" ? "Historical import: the bank balance will stay unchanged by this import." : "New import: the selected transactions will update the bank balance."}</p>
        </ConfirmDialog>}
      </>}
    </>}
  </section>;
}
