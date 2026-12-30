/** Loads actual salary data and refreshes it after backend mutations. */
"use client";
import { useEffect, useState } from "react";
import { accountService } from "@/services/account.service";
import { salaryService } from "@/services/salary.service";
import type { BankAccount } from "@/models/bankAccount";
import type { SalaryPayment, AccountTransfer } from "@/models/salary";

export type SalaryData = {accounts: BankAccount[]; payments: SalaryPayment[]; transfers: AccountTransfer[]};
export function useSalaryData(includePayments: boolean, includeTransfers: boolean) {
  const [data,setData] = useState<SalaryData|null>(null);
  const [error,setError] = useState("");
  const [version,setVersion] = useState(0);
  const [loaded,setLoaded] = useState(-1);
  useEffect(()=>{
    let active = true;
    Promise.all([accountService.accounts(),
      includePayments?salaryService.payments().then(result=>result.data):Promise.resolve([] as SalaryPayment[]),
      includeTransfers?salaryService.transfers().then(result=>result.data):Promise.resolve([] as AccountTransfer[])])
      .then(([accounts,payments,transfers])=>{
        if (active) {setData({accounts:accounts.data,payments,transfers});setError("");}
      }).catch(error=>{if(active)setError(error instanceof Error?error.message:"Unable to load salary data.");})
      .finally(()=>{if(active)setLoaded(version);});
    return ()=>{active=false;};
  },[version,includePayments,includeTransfers]);
  return {data,error,loading:loaded!==version,refresh:()=>setVersion(v=>v+1)};
}
