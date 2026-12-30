/** Checks the displayed savings interest estimate against the backend's decimal rules. */
import assert from "node:assert/strict";
import test from "node:test";
import { estimatedMonthlyInterest } from "../utils/finance.ts";

test("monthly interest estimate uses the current balance and annual percentage", () => {
  assert.equal(estimatedMonthlyInterest(1000,4.5),3.75);
  assert.equal(estimatedMonthlyInterest(1000,4.1234),3.44);
  assert.equal(estimatedMonthlyInterest(1200,5),5);
  assert.equal(estimatedMonthlyInterest(1,6),0.01);
  assert.equal(estimatedMonthlyInterest(1,5),0);
});

test("disabled interest and nonpositive balances do not show a credit", () => {
  for (const rate of [null,undefined,0,-1,101,NaN]) assert.equal(estimatedMonthlyInterest(1000,rate),0);
  for (const balance of [0,-100,NaN,Infinity,1e30]) assert.equal(estimatedMonthlyInterest(balance,5),0);
});
