/** Ensures dashboard charts aggregate only actual in-period transactions. */
import test from "node:test";
import assert from "node:assert/strict";
import { cashFlowGroups, chartCategories } from "../features/dashboard/utils/dashboard-metrics.ts";

test("cash flow buckets use selected month, signed amounts and current-day cutoff", () => {
  const period = {start:"2026-12-01",end:"2026-12-31"};
  const rows = [
    {date:"2026-11-30",amount:900}, {date:"2026-12-01",amount:50},
    {date:"2026-12-07",amount:-12.25}, {date:"2026-12-08",amount:-25},
    {date:"2026-12-16",amount:100}, {date:"2026-12-23",amount:-10},
    {date:"2026-12-24",amount:300}, {date:"2027-01-01",amount:500},
  ];
  assert.deepEqual(cashFlowGroups(rows, period, "2026-12-23"), [
    {start:1,end:7,income:50,expenses:12.25},
    {start:8,end:14,income:0,expenses:25},
    {start:15,end:21,income:100,expenses:0},
    {start:22,end:23,income:0,expenses:10},
  ]);
});

test("historical month includes its final partial week and no artificial activity", () => {
  const groups = cashFlowGroups([], {start:"2026-11-01",end:"2026-11-30"}, "2026-12-23");
  assert.equal(groups.length, 5);
  assert.deepEqual(groups.at(-1), {start:29,end:30,income:0,expenses:0});
  assert.ok(groups.every(group => group.income === 0 && group.expenses === 0));
});

test("spending chart groups small categories without losing cents", () => {
  const groups = [30,20,10,5,3.1,2.2].map((amount,i) => ({category:"Category " + i, amount}));
  assert.deepEqual(chartCategories(groups), [...groups.slice(0,4), {category:"Other categories", amount:5.3}]);
  assert.equal(chartCategories([]).length,0);
});

