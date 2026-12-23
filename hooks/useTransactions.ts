/** Loads and refreshes saved history for a set of owned bank accounts. */
"use client";

import { useEffect, useState } from "react";
import { transactionService } from "@/services/transaction.service";
import type { Transaction } from "@/models/transaction";

export function useTransactions(accountIds: number[]) {
  const [history, setHistory] = useState<Transaction[] | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const accountKey = accountIds.join(",");
  useEffect(() => {
    let active = true;
    transactionService.listHistory(accountKey ? accountKey.split(",").map(Number) : [])
      .then(data => { if (active) { setHistory(data); setError(""); } })
      .catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [accountKey, version]);
  return { history, setHistory, error, refresh: () => setVersion(v => v + 1) };
}
