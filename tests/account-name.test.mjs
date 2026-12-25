/** Verifies the account name API contract, including explicitly clearing a saved name. */
import assert from "node:assert/strict";
import test from "node:test";

test("creating and editing accounts includes the name and supports clearing it", async t => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:5004";
  const {accountService} = await import("../services/account.service.ts");
  Object.defineProperty(globalThis, "sessionStorage", {configurable: true, value: {getItem: () => "test-token"}});
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const body = JSON.parse(options.body);
    calls.push({url, method: options.method, body});
    return Response.json({bankAccountId: 7, ...body, accountName: body.accountName || null}, {status: options.method === "POST" ? 201 : 200});
  });
  const account = {accountName: "Everyday", accountNumber: "1234", balance: 150, currency: "NZD"};
  assert.equal((await accountService.create(account)).data.accountName, "Everyday");
  assert.equal((await accountService.update(7, {...account, accountName: "Savings"})).data.accountName, "Savings");
  assert.equal((await accountService.update(7, {...account, accountName: ""})).data.accountName, null);
  assert.deepEqual(calls, [
    {url: "http://localhost:5004/api/accounts", method: "POST", body: account},
    {url: "http://localhost:5004/api/accounts/7", method: "PUT", body: {...account, accountName: "Savings"}},
    {url: "http://localhost:5004/api/accounts/7", method: "PUT", body: {...account, accountName: ""}},
  ]);
});
