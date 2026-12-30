/** Tests the Everyday/Salary API contract and dashboard isolation using mocked backend responses. */
import assert from "node:assert/strict";
import test from "node:test";
import { accountBalances } from "../utils/finance.ts";
import { reportPdfTitle } from "../features/reports/utils/report-pdf.ts";

process.env.NEXT_PUBLIC_API_URL = "http://localhost:5004";
Object.defineProperty(globalThis, "sessionStorage", {configurable:true, value:{getItem:() => "test-token"}});
const {accountService} = await import("../services/account.service.ts");
const {loadSectionFinancialData} = await import("../services/financial-data.service.ts");
const {reportService} = await import("../services/report.service.ts");

test("dashboard requests only Everyday and excludes Salary records even if returned by the API", async t => {
  const calls = [];
  const accounts = [
    {bankAccountId:1, section:"everyday", currency:"NZD", balance:100},
    {bankAccountId:2, section:"salary", currency:"NZD", balance:9000},
  ];
  const transactions = [{transactionId:1, bankAccountId:1, amount:-20}, {transactionId:2, bankAccountId:2, amount:500}];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const path = new URL(url);
    calls.push(path.pathname + path.search);
    assert.equal(options.headers.get("Authorization"), "Bearer test-token");
    // Deliberately simulate a mixed response to verify the defensive client boundary.
    return Response.json(path.pathname === "/api/accounts" ? accounts : transactions);
  });
  const everyday = await loadSectionFinancialData("everyday");
  assert.deepEqual(calls.sort(), ["/api/accounts?section=everyday","/api/transactions?section=everyday"]);
  assert.deepEqual(everyday.accounts.map(a=>a.bankAccountId), [1]);
  assert.deepEqual(everyday.transactions.map(a=>a.transactionId), [1]);
  assert.equal(accountBalances(everyday.accounts)[0].balance,100);
  calls.length = 0;
  const salary = await loadSectionFinancialData("salary");
  assert.deepEqual(calls.sort(), ["/api/accounts?section=salary","/api/transactions?section=salary"]);
  assert.deepEqual(salary.transactions.map(a=>a.transactionId), [2]);
  assert.equal(accountBalances(salary.accounts)[0].balance,9000);
});

test("account create and section-only changes send the backend section contract", async t => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    calls.push({path:new URL(url).pathname, method:options.method, body:JSON.parse(options.body)});
    return Response.json({bankAccountId:1, section:JSON.parse(options.body).section});
  });
  await accountService.create({accountName:"Savings", section:"salary", balance:100});
  await accountService.updateSection(1,"everyday");
  assert.deepEqual(calls, [
    {path:"/api/accounts",method:"POST",body:{accountName:"Savings",section:"salary",balance:100}},
    {path:"/api/accounts/1/section",method:"PUT",body:{section:"everyday"}},
  ]);
});

test("report and real PDF requests preserve section, period, date and authorization", async t => {
  const calls = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const path = new URL(url);
    calls.push(path.pathname + path.search);
    assert.equal(options.headers.get("Authorization"), "Bearer test-token");
    if (path.pathname.endsWith("/export")) {
      assert.equal(options.headers.get("Accept"), "application/pdf");
      return new Response("%PDF-1.4", {headers:{"Content-Type":"application/pdf"}});
    }
    return Response.json({section:"salary",period:"weekly",startDate:"2026-12-21",endDate:"2026-12-27",accounts:[],transactions:[]});
  });
  const report = await reportService.getReport("salary","weekly","2026-12-21");
  assert.equal(report.data.section,"salary");
  const pdf = await reportService.exportPdf("salary","weekly","2026-12-21");
  assert.equal(await pdf.data.text(), "%PDF-1.4");
  assert.deepEqual(calls, [
    "/api/reports?section=salary&period=weekly&date=2026-12-21",
    "/api/reports/export?section=salary&period=weekly&date=2026-12-21",
  ]);
  assert.equal(reportPdfTitle("monthly",{start:"2026-12-01",end:"2026-12-31"},"salary"),"FinSight-AI-salary-monthly-2026-12");
});
