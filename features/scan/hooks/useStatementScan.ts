/** Coordinates upload, extraction, editable review, import and balance refresh. */
"use client";

import { useUser } from "@/context/SessionContext";
import { useEffect, useRef, useState } from "react";
import { accountService, categoryService, transactionService, aiService, reviewRows, confirmedRows, useExtractionSettings, detectCategory, readCategoryRules } from "@/context/AppContext";
import type { ReviewRow } from "@/features/scan/utils/statement-review";
import type { CategoryMatch } from "@/features/categories/utils/category-rules";
import { parseSection, type BankAccount } from "@/models/bankAccount";
import type { Category } from "@/models/category";
import { validateImageBatch } from "@/utils/image-batch";
import type { ImageBatchExtractionResponse } from "@/models/api";


export type ImportMode = "new" | "historical";

export function useStatementScan() {
  const { userId } = useUser();
  const credentials = useExtractionSettings();
  const [accounts, setAccounts] = useState<BankAccount[] | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [accountId, setAccountId] = useState(0);
  const [uploads, setUploads] = useState<{ file: File; previewUrl: string }[]>([]);
  const uploadedRef = useRef<typeof uploads>([]);
  const [result, setResult] = useState<ImageBatchExtractionResponse | null>(null);
  const [rows, setRows] = useState<(ReviewRow & { source?: CategoryMatch["source"] | "manual" })[]>([]);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [importMode, setImportMode] = useState<ImportMode | null>(null);
  const [saved, setSaved] = useState<{ count: number; mode: ImportMode } | null>(null);
  const [balanceRefreshError, setBalanceRefreshError] = useState("");
  const picker = useRef<HTMLInputElement>(null);
  const account = accounts?.find(a => a.bankAccountId === accountId);
  const selectedRows = rows.filter(row => row.selected);
  const count = selectedRows.length;
  const importOrder = new Map(selectedRows.map((row,index) => [row.id,index+1]));

  useEffect(() => {
    let active = true;
    const params = new URLSearchParams(window.location.search);
    const requested = Number(params.get("account"));
    const section = params.has("section") ? parseSection(params.get("section")) : undefined;
    Promise.all([accountService.accounts(section), categoryService.categories()]).then(([bank, options]) => {
      if (!active) return;
      const scoped = section ? bank.data.filter(account => account.section === section) : bank.data;
      setAccounts(scoped);
      setCategories(options.data);
      if (scoped.some(a => a.bankAccountId === requested)) setAccountId(requested);
      else if (scoped.length === 1) setAccountId(scoped[0].bankAccountId);
    }).catch(err => { if (active) setError(err.message); });
    return () => { active = false; };
  }, []);

  // Release previews when removed, reset or the page unmounts.
  useEffect(() => () => uploadedRef.current.forEach(upload => URL.revokeObjectURL(upload.previewUrl)), []);

  function replaceUploads(next: typeof uploads) {
    uploadedRef.current.filter(upload => !next.includes(upload)).forEach(upload => URL.revokeObjectURL(upload.previewUrl));
    uploadedRef.current = next;
    setUploads(next);
  }

  function reset() {
    replaceUploads([]);
    setResult(null);
    setRows([]);
    setImportMode(null);
    setError("");
    setSaved(null);
    if (picker.current) picker.current.value = "";
  }

  function choose(images: File[]) {
    if (busy || result || !images.length) return;
    setSaved(null);
    setError("");
    try {
      validateImageBatch([...uploadedRef.current.map(upload => upload.file), ...images]);
      replaceUploads([...uploadedRef.current, ...images.map(file => ({file, previewUrl: URL.createObjectURL(file)}))]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Invalid screenshot batch.");
    }
    if (picker.current) picker.current.value = "";
  }

  function removeImage(index: number) {
    if (busy || result) return;
    replaceUploads(uploadedRef.current.filter((_, i) => i !== index));
    setError("");
  }

  async function scan() {
    if (!uploads.length || !account || busy || result || !credentials) return;
    setError("");
    setBusy("Scanning " + uploads.length + " screenshot(s). Larger batches may take several minutes.");
    try {
      const { data } = await aiService.extractBatch(accountId, uploads.map(upload => upload.file), credentials);
      if (data.bankAccountId !== accountId) throw new Error("The scan returned a different account. Please try again.");
      const rules = readCategoryRules(userId);
      // Rules override the AI's category suggestion before the user reviews the row.
      setRows(reviewRows(data.transactions, categories).map(row => {
        const match = detectCategory(row.description, row.suggestion, categories, rules);
        return {...row, categoryId:match.categoryId, suggestion:match.name, source:match.source};
      }));
      setImportMode(null);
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
      if (!importMode) throw new Error("Choose an import type before saving.");
      const selected = confirmedRows(rows);
      setBusy("Importing transactions…");
      await transactionService.importTransactions(accountId, selected, importMode === "new");
      reset();
      setSaved({ count: selected.length, mode: importMode });
      // The import has committed. A failed balance refresh must not make it appear unsaved.
      await refreshBalances();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed. Check your account before retrying.");
    } finally { setBusy(""); }
  }

  async function refreshBalances() {
    try {
      const params = new URLSearchParams(window.location.search);
      const section = params.has("section") ? parseSection(params.get("section")) : undefined;
      const {data} = await accountService.accounts(section);
      setAccounts(section ? data.filter(account => account.section === section) : data);
      setBalanceRefreshError("");
    } catch (err) {
      setBalanceRefreshError("Transactions were imported, but the latest balances could not be loaded. " + (err instanceof Error ? err.message : "Refresh to try again."));
    }
  }

  function selectAccount(id: number) {
    setAccountId(id); setSaved(null); setError("");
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
    credentials, accounts, categories, accountId, uploads, result, rows, busy, error, saved,
    balanceRefreshError, picker, account, count, importOrder, reset, choose, removeImage, scan, edit, importSelected,
    importMode, setImportMode, selectAccount, selectAll, removeRow, retryBalanceRefresh,
  };
}

export type StatementScan = ReturnType<typeof useStatementScan>;
