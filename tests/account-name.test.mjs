/** Verifies the account metadata and savings interest API contract, including explicitly clearing a saved name. */
import assert from "node:assert/strict";
import test from "node:test";

test("creating and editing accounts includes metadata and supports disabling interest", async t => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:5004";
  const {accountService} = await import("../services/account.service.ts");
  Object.defineProperty(globalThis, "sessionStorage", {configurable: true, value: {getItem: () => "test-token"}});
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const body = JSON.parse(options.body);
    calls.push({url, method: options.method, body});
    return Response.json({bankAccountId: 7, ...body, accountName: body.accountName || null, accountType: body.accountType || null, bankName: body.bankName || null, nextSavingsInterestDate: body.savingsInterestRate > 0 ? "2027-01-30" : null}, {status: options.method === "POST" ? 201 : 200});
  });
  const account = {accountName: "Everyday", accountNumber: "1234", accountType: "Savings", bankName: "ASB", savingsInterestRate: 4.5, balance: 150, currency: "NZD"};
  const created = (await accountService.create(account)).data;
  assert.equal(created.accountName, "Everyday");
  assert.equal(created.nextSavingsInterestDate, "2027-01-30");
  assert.equal(created.savingsInterestRate, 4.5);
  assert.equal((await accountService.update(7, {...account, accountName: "Savings"})).data.accountName, "Savings");
  const cleared = (await accountService.update(7, {...account, accountName: "", accountType: "", bankName: "", savingsInterestRate: 0})).data;
  assert.equal(cleared.accountName, null);
  assert.equal(cleared.accountType, null);
  assert.equal(cleared.bankName, null);
  assert.equal(cleared.savingsInterestRate, 0);
  assert.deepEqual(calls, [
    {url: "http://localhost:5004/api/accounts", method: "POST", body: account},
    {url: "http://localhost:5004/api/accounts/7", method: "PUT", body: {...account, accountName: "Savings"}},
    {url: "http://localhost:5004/api/accounts/7", method: "PUT", body: {...account, accountName: "", accountType: "", bankName: "", savingsInterestRate: 0}},
  ]);
});
