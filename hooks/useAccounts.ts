/** Provides a shared hook to load and refresh the user's bank accounts. */
"use client";

import { useEffect, useState } from "react";
import { accountService } from "@/services/account.service";
import type { BankAccount } from "@/models/bankAccount";

/** Load the user's bank accounts and refresh their saved balances after a mutation. */
export function useAccounts() {
  const [accounts, setAccounts] = useState<BankAccount[] | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [loadedVersion, setLoadedVersion] = useState(-1);

  useEffect(() => {
    let active = true;
    accountService.accounts().then(({data}) => {
      if (active) { setAccounts(data); setError(""); }
    }).catch(err => {
      if (active) setError(err instanceof Error ? err.message : "Unable to load accounts.");
    }).finally(() => {
      if (active) setLoadedVersion(version);
    });
    return () => { active = false; };
  }, [version]);

  return { accounts, setAccounts, error, loading:loadedVersion !== version, refresh:() => setVersion(v => v+1) };
}
