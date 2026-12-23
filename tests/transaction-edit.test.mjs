/** Verifies that transaction edits use a single update request without changing balance flags or account ownership. */
import assert from "node:assert/strict";
import test from "node:test";

test("saved transaction edits call PUT and never delete or recreate the transaction", async t => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:5004";
  const { transactionService } = await import("../services/transaction.service.ts");
  Object.defineProperty(globalThis, "sessionStorage", {configurable:true, value:{getItem: () => "test-token"}});
  const calls = [];
  let unsupported = false;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({url, method:options.method, body:JSON.parse(options.body), auth:options.headers.get("Authorization")});
    return unsupported ? new Response(null,{status:405}) : new Response(null,{status:204});
  });
  const entry = {date:"2026-12-22T00:00:00", description:"Updated purchase", amount:-37.50, categoryId:4};
  await transactionService.updateTransaction(123, {...entry, bankAccountId:55, affectsBalance:false});
  assert.deepEqual(calls, [{url:"http://localhost:5004/api/transactions/123", method:"PUT", body:entry, auth:"Bearer test-token"}]);
  unsupported = true;
  await assert.rejects(transactionService.updateTransaction(123, entry), /backend does not support editing saved transactions yet/);
  assert.equal(calls.length, 2);
  assert.ok(calls.every(call => call.method === "PUT"));
});
