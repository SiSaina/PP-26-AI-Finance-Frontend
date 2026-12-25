/** Tests report PDF filename and export behaviour. */
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import ts from "typescript";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { exportReportPdf, reportPdfTitle } from "../features/reports/utils/report-pdf.ts";
import { reportPeriod, reportRows, reportTotals, monthlyExpenses } from "../features/reports/utils/reports.ts";

// Transpile the actual print-only React component (Node's native TS loader does not handle TSX).
const source = new URL("../features/reports/components/ReportPrint.tsx", import.meta.url);
const compiled = ts.transpileModule(readFileSync(source,"utf8"), {compilerOptions:{jsx:ts.JsxEmit.ReactJSX,module:ts.ModuleKind.CommonJS}}).outputText;
const component = {exports:{}};
new Function("require", "module", "exports", compiled)(createRequire(source), component, component.exports);
const { ReportPrint } = component.exports;

const accounts = [{bankAccountId:1,accountName:"Everyday",accountNumber:"1234",currency:"NZD",balance:200},{bankAccountId:2,accountNumber:"Savings",currency:"USD",balance:100}];
const transactions = [
  {transactionId:1,bankAccountId:1,date:"2026-11-09",description:"Groceries & produce",amount:-45,category:{name:"Groceries"}},
  {transactionId:2,bankAccountId:1,date:"2026-11-15",description:"Weekly pay",amount:200,category:{name:"Income"}},
  {transactionId:3,bankAccountId:1,date:"2026-11-30",description:"Rent payment",amount:-100,category:{name:"Rent"}},
  {transactionId:4,bankAccountId:2,date:"2026-11-11",description:"Other account transaction",amount:-20,category:null},
  {transactionId:5,bankAccountId:1,date:"2026-12-01",description:"Outside selected month",amount:-5,category:null},
];
function printMarkup(mode,anchor,accountId) {
  const today = "2026-12-22";
  const period = reportPeriod(mode,anchor);
  const rows = reportRows(transactions,accounts,period,today,accountId);
  const totals = reportTotals(rows,accounts,accountId);
  const expenseSummaries = mode === "monthly" ? totals.map(total=>({currency:total.currency,groups:monthlyExpenses(rows,total.currency)})) : [];
  return renderToStaticMarkup(createElement(ReportPrint,{mode,period,today,accounts,accountId,rows,totals,expenseSummaries}));
}

test("weekly printable report uses the chosen historical week, account and real rows", () => {
  const html = printMarkup("weekly","2026-11-11",1);
  assert.match(html,/Weekly financial report/);
  assert.match(html,/9 Nov 2026 - 15 Nov 2026/);
  assert.match(html,/Everyday \(NZD\)/);
  assert.match(html,/<td>Everyday<\/td>/);
  assert.match(html,/Groceries &amp; produce/);
  assert.match(html,/Weekly pay/);
  assert.match(html,/155\.00/);
  assert.match(html,/Current bank balance/);
  assert.match(html,/<td>NZD<\/td><td class="print-number">200\.00<\/td>/);
  assert.doesNotMatch(html,/<td>USD<\/td>/);
  assert.doesNotMatch(html,/Rent payment|Other account transaction|Outside selected month|Monthly spending breakdown/);
});

test("monthly printable report includes all saved details and category summaries by currency", () => {
  const html = printMarkup("monthly","2026-11-01",0);
  assert.match(html,/Monthly financial report/);
  assert.match(html,/1 Nov 2026 - 30 Nov 2026/);
  assert.match(html,/Monthly spending breakdown - NZD/);
  assert.match(html,/Monthly spending breakdown - USD/);
  assert.match(html,/Rent payment/);
  assert.match(html,/Other account transaction/);
  assert.match(html,/<td>NZD<\/td><td class="print-number">200\.00<\/td>/);
  assert.match(html,/<td>USD<\/td><td class="print-number">100\.00<\/td>/);
  assert.match(html,/not a historical closing balance/);
  assert.doesNotMatch(html,/Outside selected month|<details/);
});

test("empty reporting period exports a truthful empty state", () => {
  const html = printMarkup("weekly","2026-10-01",0);
  assert.match(html,/No transactions in this period/);
  assert.match(html,/<td>NZD<\/td><td class="print-number">200\.00<\/td>/);
});

test("PDF export suggests the selected period filename and restores the document title", () => {
  const weekly = reportPeriod("weekly","2026-11-11");
  const monthly = reportPeriod("monthly","2026-11-01");
  assert.equal(reportPdfTitle("weekly",weekly),"FinSight-AI-weekly-2026-11-09-to-2026-11-15");
  assert.equal(reportPdfTitle("monthly",monthly),"FinSight-AI-monthly-2026-11");
  globalThis.document = {title:"Reports"};
  globalThis.window = {print:()=>assert.equal(document.title,"FinSight-AI-monthly-2026-11")};
  try {
    exportReportPdf("monthly",monthly);
    assert.equal(document.title,"Reports");
  } finally {
    delete globalThis.document;
    delete globalThis.window;
  }
});
