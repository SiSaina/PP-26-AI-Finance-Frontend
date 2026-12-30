/** Loads and refreshes saved history for a set of owned bank accounts. */
"use client";

import { useEffect, useState } from "react";
import { transactionService } from "@/services/transaction.service";
import type { Transaction } from "@/models/transaction";
import type { AccountSection } from "@/models/bankAccount";

export function useTransactions(accountIds: number[], section?: AccountSection) {
  const [history, setHistory] = useState<Transaction[] | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const accountKey = accountIds.join(",");
  useEffect(() => {
    let active = true;
    const ids = accountKey ? accountKey.split(",").map(Number) : [];
    (section ? transactionService.sectionHistory(section).then(({data}) => data.filter(row => ids.includes(row.bankAccountId))) : transactionService.listHistory(ids))
      .then(data => { if (active) { setHistory(data); setError(""); } })
      .catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [accountKey, section, version]);
  return { history, setHistory, error, refresh: () => setVersion(v => v + 1) };
}
