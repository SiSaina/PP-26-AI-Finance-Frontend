/** Exports salary payments, allocations and linked transfers without mixing currencies. */
import type { BankAccount } from "@/models/bankAccount";
import type { SalaryReport } from "@/models/salary";
import { PdfDocument } from "../../../utils/pdf-document.ts";
import { accountLabel, formatDate as date, formatAmount as amount } from "../../../utils/format.ts";
import { money, paymentTotals, salaryTotals } from "./salary.ts";

const number = (label:string,width:number)=>({label,width,align:"right" as const});

export function createSalaryPdf(report:SalaryReport,accounts:BankAccount[],today:string) {
  const byAccount=new Map(accounts.map(a=>[a.bankAccountId,a]));
  const byTransfer=new Map(report.transfers.map(t=>[t.accountTransferId,t]));
  const label=(id:number)=>byAccount.has(id)?accountLabel(byAccount.get(id)!):"Account #"+id;
  const doc=new PdfDocument(
    report.period==="weekly"?"Weekly salary allocation report":"Monthly salary allocation report",
    date(report.startDate)+" - "+date(report.endDate),
    "Salary management | "+(report.endDate>=today?"Through "+date(today):"Completed period")+" | Generated "+date(today),
  );

  doc.heading("Salary overview");
  doc.table([{label:"Currency",width:14},number("Salary received",18),number("Planned allocation",18),number("Actual sent",18),number("Fees",14),number("Remaining",18)],
    salaryTotals(report.payments).map(t=>[t.currency,amount(t.salary),amount(t.planned),amount(t.actual),amount(t.fees),amount(t.salary-t.actual-t.fees)]),"No salary payments in this period.");
  doc.paragraph("Remaining means salary less confirmed principal and fees, not the current bank balance. All summary amounts are in the salary currency.");
  doc.heading("Current salary account balances");
  doc.table([{label:"Account",width:42},{label:"Bank",width:25},{label:"Currency",width:13},number("Balance",20)],
    accounts.filter(a=>a.section==="salary").map(a=>[accountLabel(a),a.bankName||"-",a.currency||"Unspecified",amount(a.balance)]),"No salary account balances available.");
  doc.paragraph("Balances are the latest saved bank balances available when this report was opened; they are not historical closing balances.");

  doc.heading("Payment history ("+report.payments.length+")");
  doc.table([{label:"Payment date",width:19},{label:"Receiving account",width:27},{label:"Description",width:24},number("Salary",18),number("Pending",12)],
    report.payments.map(p=>[date(p.date),label(p.bankAccountId),p.description||"-",money(p.amount,p.currency),String(paymentTotals(p).pending)]));
  for(const payment of report.payments) {
    const total=paymentTotals(payment);
    doc.heading(date(payment.date)+" | "+money(payment.amount,payment.currency));
    doc.paragraph("Receiving account: "+label(payment.bankAccountId)+(payment.description?" | "+payment.description:""));
    doc.table([{label:"Destination",width:20},number("Rule",10),number("Planned",14),number("Actual sent",14),number("Received",15),number("Fee",12),{label:"Status",width:15}],
      payment.allocations.map(a=>{
        const transfer=a.accountTransferId==null?undefined:byTransfer.get(a.accountTransferId);
        return [label(a.destinationAccountId),a.percentage+"%",amount(a.plannedAmount),a.actualSourceAmount==null?"-":amount(a.actualSourceAmount),
          a.actualReceivedAmount==null?"-":money(a.actualReceivedAmount,transfer?.destinationCurrency??null),
          a.actualFee==null?"-":amount(a.actualFee),a.accountTransferId==null?"Pending":"Confirmed"];
      }),"No allocation rules were recorded for this payment.");
    doc.paragraph("All amounts in "+payment.currency+" except Received, which shows its own currency. Planned: "+money(total.planned,payment.currency)+" | Unallocated: "+money(total.unallocated,payment.currency)+
      " | Actual sent: "+money(total.actual,payment.currency)+" | Fees: "+money(total.fees,payment.currency)+" | Remaining: "+money(total.remaining,payment.currency)+
      " | Pending: "+total.pending);
  }
  doc.heading("Linked transfers ("+report.transfers.length+")");
  doc.table([{label:"Date / status",width:16},{label:"From",width:19},{label:"To",width:19},number("Sent",16),number("Received",16),number("Fee",14)],
    report.transfers.map(t=>[date(t.date)+" | "+(t.affectsBalance?"Recorded":"Historical"),label(t.sourceAccountId),label(t.destinationAccountId),money(t.sourceAmount,t.sourceCurrency),money(t.receivedAmount,t.destinationCurrency),money(t.feeAmount,t.sourceCurrency)]));
  doc.paragraph("The report follows salary payment dates. Linked transfers can occur outside the selected period. Historical transfers were recorded without changing bank balances; no currency conversion is estimated.");
  return doc.toBlob();
}
