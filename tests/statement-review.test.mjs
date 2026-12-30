/** Tests the statement review and import validation helpers. */
import assert from "node:assert/strict";
import test from "node:test";
import { confirmedRows, reviewRows } from "../features/scan/utils/statement-review.ts";

const sample = [
  { date: "2026-12-20T00:00:00", amount: -50, description: "Shop", categoryName: "groceries" },
  { date: null, amount: null, description: "Unclear", categoryName: "Unknown" },
  { date: "2026-12-19", amount: 100, description: "Salary", categoryName: null },
];
const categories = [{ categoryId: 4, name: "Groceries" }];

test("account and manual transaction creation use the new API contracts and surface rejected requests", async t => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:5004";
  const { financeApi } = await import("../services/finance-api.ts");
  Object.defineProperty(globalThis, "sessionStorage", {configurable:true, value:{getItem: () => "test-token"}});
  const calls = [];
  let rejectImport = false;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({url, method:options.method, body:JSON.parse(options.body)});
    if (url.endsWith("/api/accounts")) return Response.json({bankAccountId:7,...JSON.parse(options.body)}, {status:201});
    if (rejectImport) return Response.json({title:"Select an existing category."},{status:400});
    return Response.json({transactionId:123,...JSON.parse(options.body)}, {status:201});
  });
  const account = {accountName:"Test account",accountNumber:"1234",balance:50,currency:"NZD"};
  const {data} = await financeApi.create(account);
  assert.equal(data.bankAccountId,7);
  const transaction = {bankAccountId:7,date:"2026-12-22",amount:-12.5,description:"Groceries",categoryId:4};
  const created = await financeApi.createTransaction(transaction);
  assert.equal(created.data.transactionId,123);
  assert.equal(created.data.affectsBalance,true);
  await financeApi.createTransaction({...transaction,affectsBalance:false});
  assert.deepEqual(calls.map(call => call.body),[account,{...transaction,affectsBalance:true},{...transaction,affectsBalance:true}]);
  assert.ok(calls[1].url.endsWith("/api/transactions"));
  assert.ok(calls.every(call => call.method==="POST"));
  rejectImport = true;
  await assert.rejects(financeApi.createTransaction(transaction), /Select an existing category/);
});

test("invalid dates and amounts only block selected transactions", () => {
  const rows = reviewRows(sample, categories);
  assert.throws(() => confirmedRows(rows), /Select/);
  assert.equal(rows[0].categoryId, 4);
  assert.equal(rows[1].categoryId, null);
  rows[1].selected = true;
  assert.throws(() => confirmedRows(rows), /date/);
  rows[1].date = "2026-02-30";
  assert.throws(() => confirmedRows(rows), /date/);
  rows[1].date = "2026-12-20";
  for (const value of ["", "0.123", "NaN", "1e8"]) {
    rows[1].amount = value;
    assert.throws(() => confirmedRows(rows), /amount/);
  }
  rows[1].amount = "0";
  assert.equal(confirmedRows(rows)[0].amount, 0);
});

test("AI settings are validated, saved for this tab and cleared on a new login", async t => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:5004";
  const { financeApi, readExtractionSettings, saveExtractionSettings } = await import("../services/finance-api.ts");
  const storage = new Map();
  Object.defineProperty(globalThis, "sessionStorage", {configurable: true, value: {
    getItem: key => storage.get(key) ?? null,
    setItem: (key, value) => storage.set(key, value),
    removeItem: key => storage.delete(key)
  }});
  const credentials = {provider:"gemini", model:"vision-test", apiKey:"fake-test-key"};
  assert.throws(() => saveExtractionSettings(credentials), /Sign in/);
  storage.set("ledger.access", "test-token");
  assert.equal(readExtractionSettings(), null);
  saveExtractionSettings(credentials);
  assert.deepEqual(readExtractionSettings(), credentials);
  assert.throws(() => saveExtractionSettings({...credentials, apiKey:""}), /API key/);
  assert.deepEqual(readExtractionSettings(), credentials);
  saveExtractionSettings({...credentials, model:"another-model"});
  assert.equal(readExtractionSettings().model, "another-model");
  t.mock.method(globalThis, "fetch", async () => Response.json({accessToken:"another-token"}));
  await financeApi.login({email:"test@example.com", password:"test"});
  assert.equal(readExtractionSettings(), null);
});

test("scan uploads the file, then import posts only edited selected rows", async t => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:5004";
  const { financeApi } = await import("../services/finance-api.ts");
  Object.defineProperty(globalThis, "sessionStorage", {configurable:true, value:{getItem: () => "test-token"}});
  const requests = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    requests.push({ url, ...options });
    if (url.endsWith("/api/ai/extract")) return Response.json({ imageId: 42, bankAccountId: 7, transactions: sample });
    return new Response(null, { status: 204 });
  });
  const file = new File(["test"], "sample.png", {type:"image/png"});
  const credentials = {provider:"gemini", model:" vision-1.0 ", apiKey:" test-only-key "};
  await assert.rejects(financeApi.extract(7, file, {...credentials, apiKey:" "}), /API key/);
  await assert.rejects(financeApi.extract(7, file, {...credentials, model:"models/example"}), /model ID/);
  await assert.rejects(financeApi.extract(7, file, {...credentials, provider:"other"}), /provider/);
  assert.equal(requests.length, 0);
  const { data } = await financeApi.extract(7, file, credentials);
  assert.equal(data.imageId, 42);
  const rows = reviewRows(data.transactions, categories);
  assert.equal(requests.length, 1);
  assert.equal(requests[0].body.get("Image").name, file.name);
  assert.equal(requests[0].body.get("BankAccountId"), "7");
  assert.equal(requests[0].body.get("Provider"), "gemini");
  assert.equal(requests[0].body.get("Model"), "vision-1.0");
  assert.equal(requests[0].body.get("ApiKey"), "test-only-key");
  assert.equal(requests[0].url.includes("test-only-key"), false);
  assert.ok(rows.every(row => !row.selected));
  Object.assign(rows[0], {selected:true, amount:"-19.99", date:"2026-12-18", description:" Food ", categoryId: 2});
  rows[2].selected = true;
  const remaining = rows.filter(row => row.id !== 2);
  await financeApi.importTransactions(7, confirmedRows(remaining), true);
  assert.equal(requests.length, 2);
  assert.ok(requests[1].url.endsWith("/api/transactions/import"));
  for (const request of requests) {
    assert.equal(request.method, "POST");
    assert.equal(request.headers.get("Authorization"), "Bearer test-token");
  }
  assert.deepEqual(JSON.parse(requests[1].body), {bankAccountId:7, affectsBalance:true, transactions:[
    {date:"2026-12-18", amount:-19.99, description:"Food", categoryId:2, affectsBalance:true}
  ]});
  for (const provider of ["openai", "anthropic"]) {
    await financeApi.extract(7, file, {...credentials, provider, apiKey:provider+"-test"});
    assert.equal(requests.at(-1).body.get("Provider"), provider);
    assert.equal(requests.at(-1).body.get("ApiKey"), provider+"-test");
  }
});

test("new and historical imports send explicit balance flags and duplicate imports are rejected", async t => {
  const {financeApi} = await import("../services/finance-api.ts");
  Object.defineProperty(globalThis, "sessionStorage", {configurable:true,value:{getItem:()=>"test-token"}});
  const reviewed = reviewRows(sample,categories);
  reviewed[0].selected = true;
  reviewed[2].selected = true;
  const confirmed = confirmedRows(reviewed);
  assert.deepEqual(confirmed.map(row=>row.amount),[-50,100]);
  assert.ok(confirmed.every(row => !("affectsBalance" in row)));
  const calls = [];
  let duplicate = false;
  t.mock.method(globalThis,"fetch",async (url,options)=>{
    calls.push({url,method:options.method,body:options.body ? JSON.parse(options.body) : undefined});
    if (duplicate) return Response.json({title:"Possible duplicate transactions.",detail:"Import rows 1 match saved transactions."},{status:409});
    if (options.method === "GET") return Response.json([{bankAccountId:7,balance:50,currency:"NZD"}]);
    return new Response(null,{status:204});
  });
  // The explicitly selected mode overrides stale per-row flags in both directions.
  await assert.rejects(financeApi.importTransactions(7,confirmed), /Choose an import type/);
  assert.equal(calls.length,0);
  await financeApi.importTransactions(7,confirmed.map(row => ({...row, affectsBalance:false})),true);
  assert.deepEqual(calls[0].body,{bankAccountId:7,affectsBalance:true,transactions:confirmed.map(row => ({...row, affectsBalance:true}))});
  await financeApi.importTransactions(7,confirmed.map(row => ({...row, affectsBalance:true})),false);
  assert.deepEqual(calls[1].body,{bankAccountId:7,affectsBalance:false,transactions:confirmed.map(row => ({...row, affectsBalance:false}))});
  await financeApi.deleteTransaction(123);
  assert.equal(calls[2].method,"DELETE");
  assert.ok(calls[2].url.endsWith("/api/transactions/123"));
  assert.equal((await financeApi.accounts()).data[0].balance,50);
  assert.deepEqual(calls.map(c=>c.method),["POST","POST","DELETE","GET"]);
  duplicate = true;
  for (const mode of [true,false]) {
    await assert.rejects(financeApi.importTransactions(7,confirmed,mode),/Import rows 1 match saved transactions/);
  }
  assert.equal(calls.length,6);
});
