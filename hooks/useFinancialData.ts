/** Loads real account balances and transaction histories for dashboard and reports. */
"use client";

import { useEffect, useState } from "react";
import { accountService } from "@/services/account.service";
import { transactionService } from "@/services/transaction.service";
import type { BankAccount } from "@/models/bankAccount";
import type { Transaction } from "@/models/transaction";

export function useFinancialData() {
  const [data, setData] = useState<{ accounts: BankAccount[]; transactions: Transaction[] } | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [loadedVersion, setLoadedVersion] = useState(-1);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const {data: accounts} = await accountService.accounts();
        const transactions = await transactionService.listHistory(accounts.map(account => account.bankAccountId));
        if (active) { setData({accounts, transactions}); setError(""); }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Unable to load your finances.");
      } finally {
        if (active) setLoadedVersion(version);
      }
    }
    void load();
    return () => { active = false; };
  }, [version]);

  return { data, error, loading: loadedVersion !== version, refresh: () => setVersion(v => v + 1) };
}
