/** Tests shared formatting and domain-specific transaction fetching. */
import assert from "node:assert/strict";
import test from "node:test";
import { accountLabel, accountReference, accountMetadata, accountOptionLabel, formatAmount, formatDate } from "../utils/format.ts";

test("shared formatters retain sign, decimal places and date-only values", () => {
  assert.equal(formatAmount(-1234.5), "-1,234.50");
  assert.equal(formatAmount(0), "0.00");
  assert.match(formatDate("2026-12-23T23:59:00"), /23 Dec 2026/);
});

test("account labels prefer names and distinguish unnamed or duplicate-name accounts", () => {
  const account = {bankAccountId: 7, accountName: " Everyday ", accountNumber: "1234", currency: "NZD", balance: 100};
  assert.equal(accountLabel(account), "Everyday");
  assert.equal(accountReference(account), "1234 | Account #7");
  assert.equal(accountOptionLabel(account), "Everyday | 1234 | Account #7 (NZD)");
  const namedBank = {...account, bankName:"ASB", accountType:"Savings"};
  assert.equal(accountMetadata(namedBank), "ASB | Savings");
  assert.equal(accountOptionLabel(namedBank), "Everyday | ASB | Savings | 1234 | Account #7 (NZD)");
  assert.equal(accountLabel({...account, accountName: null}), "1234");
  assert.equal(accountLabel({...account, accountName: " ", accountNumber: null}), "Account #7");
  assert.notEqual(accountOptionLabel(account), accountOptionLabel({...account, bankAccountId: 8}));
  assert.equal(accountOptionLabel({...account, accountName: null, accountNumber: null}), "Account #7 (NZD)");
});

test("shared transaction history loads only requested accounts and sorts newest first", async t => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:5004";
  const { transactionService } = await import("../services/transaction.service.ts");
  Object.defineProperty(globalThis, "sessionStorage", { configurable: true, value: { getItem: () => "test-token" } });
  const ids = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const id = Number(new URL(url).searchParams.get("bankAccountId"));
    ids.push(id);
    assert.equal(options.headers.get("Authorization"), "Bearer test-token");
    const transactions = id === 7 ? [
      { transactionId: 1, date: "2026-12-20" },
      { transactionId: 3, date: "2026-12-23" },
    ] : [{transactionId: 2, date: "2026-12-23"}];
    return Response.json(transactions);
  });
  assert.deepEqual((await transactionService.listHistory([7, 9])).map(row => row.transactionId), [3, 2, 1]);
  assert.deepEqual(ids, [7, 9]);
  assert.deepEqual(await transactionService.listHistory([]), []);
  assert.deepEqual(ids, [7, 9]);
});
