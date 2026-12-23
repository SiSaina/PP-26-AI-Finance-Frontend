/** Tests report date ranges, transaction filtering and financial totals. */
import assert from "node:assert/strict";
import test from "node:test";
import { todayInNewZealand, latestSunday, reportPeriod, shiftPeriod, reportRows, reportTotals, monthlyExpenses, expenseGroup } from "../features/reports/utils/reports.ts";

test("weeks run Monday to Sunday across months, years and NZ local midnight", () => {
  assert.equal(todayInNewZealand(new Date("2026-12-19T12:00:00Z")), "2026-12-20");
  assert.equal(latestSunday("2026-12-22"), "2026-12-20");
  assert.equal(latestSunday("2026-12-20"), "2026-12-20");
  assert.deepEqual(reportPeriod("weekly", "2026-12-31"), { start:"2026-12-28", end:"2027-01-03" });
  assert.equal(shiftPeriod("weekly", reportPeriod("weekly", "2026-12-20"), -1), "2026-12-13");
  assert.deepEqual(reportPeriod("monthly","2028-02-20"), { start:"2028-02-01", end:"2028-02-29" });
  assert.equal(shiftPeriod("monthly",reportPeriod("monthly","2026-01-25"),-1),"2025-12-01");
});

const accounts = [
  {bankAccountId:1,accountNumber:"Everyday",currency:"NZD",balance:100},
  {bankAccountId:2,accountNumber:"Travel",currency:"USD",balance:20},
];
const transaction = (transactionId, bankAccountId, date, amount, name, description = "") => ({
  transactionId, bankAccountId, date:date+"T00:00:00", amount,
  category:name ? {categoryId:transactionId,name} : null, description,
});
const transactions = [
  transaction(1,1,"2026-12-14",-12.34,"Groceries"),
  transaction(2,1,"2026-12-20",-20,"Dining"),
  transaction(3,1,"2026-12-19",-450,"Rent"),
  transaction(4,1,"2026-12-18",-80,"Utilities","Electricity bill"),
  transaction(5,1,"2026-12-18",-20,"Utilities","Water bill"),
  transaction(6,1,"2026-12-16",-200,null,"Laptop"),
  transaction(7,1,"2026-12-15",1200,"Salary"),
  transaction(8,2,"2026-12-20",-10,"Dining"),
  transaction(9,1,"2026-12-13",-10,"Groceries"),
  transaction(10,1,"2026-12-21",-2,"Other"),
  transaction(11,99,"2026-12-20",-100,"Other"),
  transaction(12,1,"2026-12-30",-99,"Other"),
];

test("weekly report includes both period boundaries, respects account selection, and separates currencies", () => {
  const p = reportPeriod("weekly","2026-12-20");
  const rows = reportRows(transactions,accounts,p,"2026-12-22");
  assert.equal(rows.length,8);
  assert.deepEqual(reportTotals(rows,accounts),[
    {currency:"NZD",balance:100,income:1200,expenses:782.34,net:417.66},
    {currency:"USD",balance:20,income:0,expenses:10,net:-10},
  ]);
  assert.deepEqual(reportRows(transactions,accounts,p,"2026-12-22",2).map(t=>t.transactionId),[8]);
});

test("current balance uses saved account balances, including accounts with no transactions, regardless of report period", () => {
  const all = [...accounts,{bankAccountId:3,accountNumber:"Savings",currency:"NZD",balance:25.75}];
  assert.deepEqual(reportTotals([],all),[
    {currency:"NZD",balance:125.75,income:0,expenses:0,net:0},
    {currency:"USD",balance:20,income:0,expenses:0,net:0},
  ]);
  assert.deepEqual(reportTotals([],all,3),[{currency:"NZD",balance:25.75,income:0,expenses:0,net:0}]);
  const month = reportRows(transactions,all,reportPeriod("monthly","2026-12-22"),"2026-12-22");
  assert.equal(reportTotals(month,all)[0].balance,125.75);
  assert.equal(reportTotals(month,all,3)[0].balance,25.75);
  assert.equal(reportTotals(month,all,3)[0].expenses,0);
});

test("monthly report groups each debit once, includes uncategorised spending, and excludes future entries", () => {
  const rows = reportRows(transactions,accounts,reportPeriod("monthly","2026-12-22"),"2026-12-22");
  const groups = monthlyExpenses(rows,"NZD");
  assert.deepEqual(groups.map(g=>[g.name,g.total]),[
    ["Everyday expenses",42.34],["Rent",450],["Electricity",80],["Other bills",20],["Other expenses",202],
  ]);
  assert.equal(groups.flatMap(g=>g.transactions).length,8);
  assert.equal(new Set(groups.flatMap(g=>g.transactions.map(t=>t.transactionId))).size,8);
  assert.equal(reportTotals(rows,accounts)[0].expenses,794.34);
  assert.equal(expenseGroup(transaction(20,1,"2026-12-10",-10,"Groceries","Power bar")),"Everyday expenses");
});
