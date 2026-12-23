/** Coordinates upload, extraction, editable review, import and balance refresh. */
"use client";

import { useUser } from "@/context/SessionContext";
import { useEffect, useRef, useState } from "react";
import { accountService, categoryService, transactionService, aiService, reviewRows, confirmedRows, useExtractionSettings, detectCategory, readCategoryRules } from "@/context/AppContext";
import type { ReviewRow } from "@/features/scan/utils/statement-review";
import type { CategoryMatch } from "@/features/categories/utils/category-rules";
import type { BankAccount } from "@/models/bankAccount";
import type { Category } from "@/models/category";
import type { ImageExtractionResponse } from "@/models/api";


export function useStatementScan() {
  const { userId } = useUser();
  const credentials = useExtractionSettings();
  const [accounts, setAccounts] = useState<BankAccount[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [accountId, setAccountId] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [result, setResult] = useState<ImageExtractionResponse | null>(null);
  const [rows, setRows] = useState<(ReviewRow & { source?: CategoryMatch["source"] | "manual" })[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(0);
  const [balanceRefreshError, setBalanceRefreshError] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const account = accounts?.find(a => a.bankAccountId === accountId);
  const selectedRows = rows.filter(row => row.selected);
  const count = selectedRows.length;
  const importOrder = new Map(selectedRows.map((row,index) => [row.id,index+1]));

  useEffect(() => {
    let active = true;
    const requested = Number(new URLSearchParams(window.location.search).get("account"));
    Promise.all([accountService.accounts(), categoryService.categories()]).then(([bank, options]) => {
      if (!active) return;
      setAccounts(bank.data);
      setCategories(options.data);
      if (bank.data.some(a => a.bankAccountId === requested)) setAccountId(requested);
      else if (bank.data.length === 1) setAccountId(bank.data[0].bankAccountId);
    }).catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  function reset() {
    setFile(null);
    setPreviewUrl("");
    setResult(null);
    setRows([]);
    setError("");
    setSaved(0);
    if (picker.current) picker.current.value = "";
  }

  function choose(image: File) {
    setSaved(0);
    setError("");
    if (!["image/jpeg", "image/png", "image/webp"].includes(image.type) || !image.size || image.size > 10 * 1024 * 1024) {
      reset();
      setError("Choose a non-empty PNG, JPEG or WebP image up to 10 MB.");
      return;
    }
    setFile(image);
    setPreviewUrl(URL.createObjectURL(image));
  }

  async function scan() {
    if (!file || !account || busy || result || !credentials) return;
    setError("");
    setBusy("Scanning screenshot…");
    try {
      const { data } = await aiService.extract(accountId, file, credentials);
      if (data.bankAccountId !== accountId) throw new Error("The scan returned a different account. Please try again.");
      const rules = readCategoryRules(userId);
      // Rules override the AI's category suggestion before the user reviews the row.
      setRows(reviewRows(data.transactions, categories).map(row => {
        const match = detectCategory(row.description, row.suggestion, categories, rules);
        return {...row, categoryId:match.categoryId, suggestion:match.name, source:match.source};
      }));
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Scan failed. Try again.");
    } finally { setBusy(""); }
  }

  function edit(id: number, change: Partial<ReviewRow>) {
    setError("");
    const rules = readCategoryRules(userId);
    setRows(current => current.map(row => {
      if (row.id !== id) return row;
      if ("categoryId" in change) return {...row, ...change, source:"manual", suggestion:null};
      if ("description" in change && row.source !== "manual") {
        const match = detectCategory(change.description ?? "", null, categories, rules);
        return {...row, ...change, categoryId:match.categoryId, suggestion:match.name, source:match.source};
      }
      return {...row, ...change};
    }));
  }

  async function importSelected() {
    if (busy || !result || result.bankAccountId !== accountId) return;
    setError("");
    try {
      const selected = confirmedRows(rows);
      setBusy("Importing transactions…");
      await transactionService.importTransactions(accountId, selected);
      reset();
      setSaved(selected.length);
      // The import has committed. A failed balance refresh must not make it appear unsaved.
      await refreshBalances();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed. Check your account before retrying.");
    } finally { setBusy(""); }
  }

  async function refreshBalances() {
    try {
      const {data} = await accountService.accounts();
      setAccounts(data);
      setBalanceRefreshError("");
    } catch (err) {
      setBalanceRefreshError("Transactions were imported, but the latest balances could not be loaded. " + (err instanceof Error ? err.message : "Refresh to try again."));
    }
  }

  function selectAccount(id: number) {
    setAccountId(id); setSaved(0); setError("");
  }

  function selectAll(selected: boolean) {
    setError(""); setRows(current => current.map(row => ({...row, selected})));
  }

  function removeRow(id: number) {
    setRows(current => current.filter(row => row.id !== id)); setError("");
  }

  async function retryBalanceRefresh() {
    setBusy("Refreshing balances.");
    await refreshBalances();
    setBusy("");
  }

  return {
    credentials, accounts, categories, accountId, file, previewUrl, result, rows, busy, error, saved,
    balanceRefreshError, picker, account, count, importOrder, reset, choose, scan, edit, importSelected,
    selectAccount, selectAll, removeRow, retryBalanceRefresh,
  };
}

export type StatementScan = ReturnType<typeof useStatementScan>;
