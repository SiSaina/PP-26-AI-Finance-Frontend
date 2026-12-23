/** Tests dashboard calculations using saved account and transaction data. */
import assert from "node:assert/strict";
import test from "node:test";
import { accountBalances, spendingByCategory } from "../utils/finance.ts";
import { reportRows } from "../features/reports/utils/reports.ts";

test("dashboard balances are grouped by currency and empty accounts yield no figures", () => {
  assert.deepEqual(accountBalances([]), []);
  assert.deepEqual(accountBalances([
    {balance: 12.34, currency: "NZD"}, {balance: -2.01, currency: "nzd"},
    {balance: 25, currency: "USD"},
  ]), [
    {currency:"NZD", balance:10.33, count:2},
    {currency:"USD", balance:25, count:1},
  ]);
});

test("dashboard categories contain only saved expenses in the chosen currency and reporting period", () => {
  const accounts = [{bankAccountId:1,currency:"NZD"},{bankAccountId:2,currency:"USD"}];
  const transactions = [
    {bankAccountId:1, transactionId:1, date:"2026-12-01", amount:-4.5, category:{name:"Food"}},
    {bankAccountId:1, transactionId:2, date:"2026-12-02", amount:-5.5, category:{name:"Food"}},
    {bankAccountId:1, transactionId:3, date:"2026-12-02", amount:-2.5, category:null},
    {bankAccountId:1, transactionId:4, date:"2026-12-03", amount:100, category:{name:"Income"}},
    {bankAccountId:2, transactionId:5, date:"2026-12-04", amount:-50, category:{name:"Food"}},
    {bankAccountId:1, transactionId:6, date:"2026-11-30", amount:-100, category:{name:"Food"}},
  ];
  const rows = reportRows(transactions,accounts,{start:"2026-12-01",end:"2026-12-31"},"2026-12-22");
  assert.deepEqual(spendingByCategory(rows,"NZD"), [{category:"Food",amount:10},{category:"Uncategorised",amount:2.5}]);
  assert.deepEqual(spendingByCategory([],"NZD"), []);
});
