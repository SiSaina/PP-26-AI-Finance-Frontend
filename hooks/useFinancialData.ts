/** Loads real account balances and transaction histories for dashboard and reports. */
"use client";

import { useEffect, useState } from "react";
import { loadSectionFinancialData } from "@/services/financial-data.service";
import type { AccountSection, BankAccount } from "@/models/bankAccount";
import type { Transaction } from "@/models/transaction";

export function useFinancialData(section: AccountSection = "everyday") {
  const [data, setData] = useState<{ accounts: BankAccount[]; transactions: Transaction[] } | null>(null);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [loadedVersion, setLoadedVersion] = useState(-1);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const result = await loadSectionFinancialData(section);
        if (active) { setData(result); setError(""); }
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : "Unable to load your finances.");
      } finally {
        if (active) setLoadedVersion(version);
      }
    }
    void load();
    return () => { active = false; };
  }, [section, version]);

  return { data, error, loading: loadedVersion !== version, refresh: () => setVersion(v => v + 1) };
}
