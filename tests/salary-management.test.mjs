/** Regression tests for salary plan contracts, currency isolation and internal transfers. */
import assert from "node:assert/strict";
import test from "node:test";
import { paymentTotals, salaryTotals, validateRules, validMoney } from "../features/salary/utils/salary.ts";
import { reportRows, reportTotals, monthlyExpenses } from "../features/reports/utils/reports.ts";
import { cashFlowGroups } from "../features/dashboard/utils/dashboard-metrics.ts";
import { spendingByCategory } from "../utils/finance.ts";

test("rules allow retained salary but reject excessive totals, duplicate destinations and the receiving account",()=>{
  assert.equal(validateRules(1,[{destinationAccountId:2,percentage:30},{destinationAccountId:3,percentage:40}]),"");
  assert.equal(validateRules(1,[]),"");
  assert.match(validateRules(1,[{destinationAccountId:2,percentage:60},{destinationAccountId:3,percentage:41}]),/100%/);
  assert.match(validateRules(1,[{destinationAccountId:2,percentage:30},{destinationAccountId:2,percentage:40}]),/once/);
  assert.match(validateRules(1,[{destinationAccountId:1,percentage:10}]),/different/);
  assert.match(validateRules(1,[{destinationAccountId:2,percentage:10.12345}]),/four decimals/);
  assert.equal(validMoney(0,true),true);
  assert.equal(validMoney(0),false);
  assert.equal(validMoney(1.001),false);
});

test("actual allocation summaries keep sent currency, fee and received currency separate",()=>{
  const payment={currency:"NZD",amount:1000,allocations:[
    {plannedAmount:250,actualSourceAmount:240,actualReceivedAmount:140,actualFee:2.5,accountTransferId:12},
    {plannedAmount:300,actualSourceAmount:null,actualReceivedAmount:null,actualFee:null,accountTransferId:null},
  ]};
  assert.deepEqual(paymentTotals(payment),{planned:550,actual:240,fees:2.5,unallocated:450,remaining:757.5,pending:1});
  const totals=salaryTotals([payment,{currency:"USD",amount:80,allocations:[]}]);
  assert.equal(totals.length,2);
  assert.equal(totals[0].actual,240);
  assert.equal(totals[0].fees,2.5);
  assert.equal(totals[1].salary,80);
});

test("transfer principal is excluded from all cash-flow metrics, but fees remain expenses",()=>{
  const accounts=[{bankAccountId:1,balance:100,currency:"NZD"}];
  const transaction=(id,amount,isTransferPrincipal)=>({transactionId:id,bankAccountId:1,date:"2026-12-20",amount,isTransferPrincipal,category:null});
  const period={start:"2026-12-01",end:"2026-12-31"};
  const rows=reportRows([transaction(1,500,false),transaction(2,-300,true),transaction(3,-5,false),transaction(4,200,true)],accounts,period,"2026-12-30");
  assert.equal(rows.length,4);
  assert.deepEqual(reportTotals(rows,accounts),[{currency:"NZD",balance:100,income:500,expenses:5,net:495}]);
  assert.equal(monthlyExpenses(rows,"NZD").reduce((sum,group)=>sum+group.total,0),5);
  assert.equal(spendingByCategory(rows,"NZD").reduce((sum,group)=>sum+group.amount,0),5);
  assert.equal(cashFlowGroups(rows,period,"2026-12-30").reduce((sum,group)=>sum+group.income,0),500);
});

test("salary APIs send backend DTOs and download the requested salary PDF",async t=>{
  process.env.NEXT_PUBLIC_API_URL="http://localhost:5004";
  const {salaryService}=await import("../services/salary.service.ts");
  Object.defineProperty(globalThis,"sessionStorage",{configurable:true,value:{getItem:()=>"test-token"}});
  const calls=[];
  t.mock.method(globalThis,"fetch",async(url,options)=>{
    const path=new URL(url);
    assert.equal(options.headers.get("Authorization"),"Bearer test-token");
    calls.push({path:path.pathname+path.search,method:options.method,body:options.body?JSON.parse(options.body):null});
    if(path.pathname.endsWith("/export"))return new Response("%PDF-1.4",{headers:{"Content-Type":"application/pdf"}});
    return Response.json([]);
  });
  const rules=[{destinationAccountId:2,percentage:16}];
  const deposit={requestId:"e94fbcaf-c4d0-429f-b944-56f8d9b339fb",bankAccountId:1,date:"2026-12-30",amount:100,description:null,existingTransactionId:20,affectsBalance:false};
  const transfer={requestId:"274c4a03-75e1-4d93-9451-b342bd2bf372",date:"2026-12-30",sourceAmount:16,receivedAmount:9,feeAmount:1.25,description:null,affectsBalance:true};
  await salaryService.rules(1);
  await salaryService.saveRules(1,rules);
  await salaryService.createPayment(deposit);
  await salaryService.confirmAllocation(7,transfer);
  await salaryService.createTransfer({...transfer,sourceAccountId:1,destinationAccountId:2});
  await salaryService.report("weekly","2026-12-28");
  const pdf=await salaryService.exportReport("monthly","2026-12-01");
  assert.equal(await pdf.data.text(),"%PDF-1.4");
  assert.deepEqual(calls,[
    {path:"/api/salary/rules/1",method:"GET",body:null},
    {path:"/api/salary/rules/1",method:"PUT",body:{rules}},
    {path:"/api/salary/payments",method:"POST",body:deposit},
    {path:"/api/salary/allocations/7/confirm",method:"POST",body:transfer},
    {path:"/api/transfers",method:"POST",body:{...transfer,sourceAccountId:1,destinationAccountId:2}},
    {path:"/api/salary/report?period=weekly&date=2026-12-28",method:"GET",body:null},
    {path:"/api/salary/report/export?period=monthly&date=2026-12-01",method:"GET",body:null},
  ]);
});
