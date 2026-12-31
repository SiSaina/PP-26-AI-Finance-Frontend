/** Checks generated PDF data, pagination and exact offsets using synthetic report fixtures. */
import test from "node:test";
import assert from "node:assert/strict";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { createFinancialPdf } from "../features/reports/utils/styled-pdf.ts";
import { createSalaryPdf } from "../features/salary/utils/salary-pdf.ts";
import { reportRows, reportTotals, monthlyExpenses } from "../features/reports/utils/reports.ts";

const accounts=[
  {bankAccountId:1,accountName:"Everyday spending",bankName:"Example Bank",accountType:"Everyday",balance:1234.56,currency:"NZD",section:"everyday"},
  {bankAccountId:2,accountName:"US savings",bankName:"Example Bank",accountType:"Savings",balance:800,currency:"USD",section:"everyday"},
];
const period={start:"2026-12-01",end:"2026-12-31"};
const txn=(id,description,amount,category,account=1,isTransferPrincipal=false)=>({transactionId:id,bankAccountId:account,date:"2026-12-20",description,amount,category:{name:category},isTransferPrincipal});
const transactions=[
  txn(1,"Salary deposit",2400,"Income"),txn(2,"Rent payment",-500,"Rent"),
  txn(3,"Groceries at the supermarket",-85.40,"Groceries"),txn(4,"Transfer principal",-100,"Transfer",1,true),
  txn(5,"Transfer fee",-2.5,"Fees"),txn(6,"USD purchase",-20,"Shopping",2),
  ...Array.from({length:45},(_,i)=>txn(i+10,"Cafe purchase "+i+" with a long merchant name (receipt #"+i+")",-5,"Dining")),
];
async function verify(blob,name) {
  assert.equal(blob.type,"application/pdf");
  const pdf=await blob.text();
  assert.ok(pdf.startsWith("%PDF-1.4"));
  const xref=Number(pdf.match(/startxref\n(\d+)/)[1]);
  assert.equal(pdf.slice(xref,xref+4),"xref");
  const refs=pdf.slice(xref).split("\n").filter(s=>/^\d{10} 00000 n/.test(s));
  refs.forEach((ref,i)=>assert.equal(pdf.slice(Number(ref.slice(0,10)),Number(ref.slice(0,10))+(i+1+" 0 obj").length),i+1+" 0 obj"));
  if(process.env.FINSIGHT_PDF_TEST_DIR)writeFileSync(join(process.env.FINSIGHT_PDF_TEST_DIR,name+".pdf"),Buffer.from(await blob.arrayBuffer()));
  return pdf;
}
function financial(accountId=0) {
  const rows=reportRows(transactions,accounts,period,"2026-12-31",accountId);
  const totals=reportTotals(rows,accounts,accountId);
  return createFinancialPdf({section:"everyday",mode:"monthly",period,today:"2026-12-31",accounts,accountId,rows,totals,expenseSummaries:totals.map(t=>({currency:t.currency,groups:monthlyExpenses(rows,t.currency)}))});
}
test("formatted monthly PDF contains filtered accounts, exact balance and repeated page headers",async()=>{
  const pdf=await verify(financial(),"financial");
  assert.match(pdf,/Monthly financial report/);
  assert.match(pdf,/1,234.56/);
  assert.match(pdf,/Spending breakdown - NZD/);
  assert.match(pdf,/Spending breakdown - USD/);
  assert.match(pdf,/Internal transfer activity/);
  assert.match(pdf,/Cafe purchase 44/);
  assert.ok(Number(pdf.match(/\/Count (\d+)/)[1])>1);
  assert.ok((pdf.match(/\(Description\)/g)||[]).length>1);
  const filtered=await verify(financial(1),"filtered");
  assert.doesNotMatch(filtered,/US savings|USD purchase|Spending breakdown - USD/);
});
test("salary PDF keeps actual and planned allocations, fees and destination currencies distinct",async()=>{
  const salaryAccounts=[{...accounts[0],section:"salary",accountName:"Salary account"},{...accounts[1],section:"salary",accountName:"Investment account"}];
  const report={section:"salary",period:"monthly",startDate:period.start,endDate:period.end,payments:[{
    salaryPaymentId:1,bankAccountId:1,date:"2026-12-20",amount:1000,currency:"NZD",description:"Pay from employer",
    allocations:[
      {destinationAccountId:2,percentage:25,plannedAmount:250,actualSourceAmount:240,actualReceivedAmount:140,actualFee:2.5,accountTransferId:12},
      {destinationAccountId:3,percentage:30,plannedAmount:300,actualSourceAmount:null,actualReceivedAmount:null,actualFee:null,accountTransferId:null}
    ]
  }],transfers:[{accountTransferId:12,date:"2026-12-21",sourceAccountId:1,destinationAccountId:2,sourceCurrency:"NZD",destinationCurrency:"USD",sourceAmount:240,receivedAmount:140,feeAmount:2.5,affectsBalance:true}]};
  const pdf=await verify(createSalaryPdf(report,salaryAccounts,"2026-12-31"),"salary");
  for(const value of ["Monthly salary allocation report","757.50","250.00","240.00","140.00 USD","2.50","Pending","Confirmed","Current salary account balances"])assert.ok(pdf.includes(value),value);
});
