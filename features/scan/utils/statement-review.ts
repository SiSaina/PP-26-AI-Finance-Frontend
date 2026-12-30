/** Prepares extracted statements for editing and validates selected import rows. */
import type { Category } from "@/models/category";
import type { ExtractedTransaction, BatchExtractedTransaction } from "@/models/api";

/** Keep incomplete edits as strings until the user confirms a selection. */
export function reviewRows(transactions: (ExtractedTransaction & Partial<Pick<BatchExtractedTransaction, "imageId" | "imageNumber" | "possibleDuplicate">>)[], categories: Category[]) {
  return transactions.map((entry, id) => ({
    id, selected: false,
    imageId: entry.imageId ?? null, imageNumber: entry.imageNumber ?? null, possibleDuplicate: entry.possibleDuplicate ?? false,
    date: entry.date?.slice(0, 10) ?? "",
    amount: entry.amount?.toString() ?? "",
    description: entry.description ?? "",
    suggestion: entry.categoryName,
    categoryId: categories.find(c => c.name.trim().toLowerCase() === entry.categoryName?.trim().toLowerCase())?.categoryId ?? null,
  }));
}

export type ReviewRow = ReturnType<typeof reviewRows>[number];

/** Send only confirmed fields. Unselected rows can still contain unknown dates or amounts. */
export function confirmedRows(rows: ReviewRow[]) {
  const chosen = rows.filter(row => row.selected);
  if (!chosen.length) throw new Error("Select at least one transaction.");
  if (chosen.length > 1000) throw new Error("Select up to 1,000 transactions per import.");
  return chosen.map(row => {
    const date = new Date(row.date);
    if (!row.date || !Number.isFinite(date.valueOf()) || date.toISOString().slice(0,10) !== row.date || row.date.startsWith("0000"))
      throw new Error("Check the date in row " + (row.id + 1) + ".");
    const amount = Number(row.amount);
    if (!/^-?(?:\d+|\d*\.\d{1,2})$/.test(row.amount) || Math.abs(amount) > Number.MAX_SAFE_INTEGER / 100)
      throw new Error("Enter a valid amount with up to two decimal places in row " + (row.id + 1) + ".");
    return { date: row.date, amount, description: row.description.trim() || null, categoryId: row.categoryId };
  });
}
