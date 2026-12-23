/** Normalises merchant names, stores custom rules and detects transaction categories. */
import type { Category } from "@/models/category";

export type CategoryRule = { id: string; phrase: string; categoryId: number };
export type CategoryMatch = { categoryId: number | null; name: string | null; source: "rule" | "ai" | "automatic" | "none" };

/** Ignore casing, punctuation and spacing differences in statement descriptions. */
export function normalizeMerchant(value: string) {
  return value.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

function matches(text: string, phrase: string) {
  const normalized = normalizeMerchant(phrase);
  return !!normalized && (" " + text + " ").includes(" " + normalized + " ");
}

const keywords: [string[], string[]][] = [
  [["groceries", "grocery", "supermarket"], ["pak n save", "paknsave", "woolworths", "countdown", "new world", "groceries", "supermarket"]],
  [["rent", "housing"], ["rent", "rental payment"]],
  [["electricity", "power", "utilities"], ["electricity", "power bill", "electric bill"]],
  [["salary", "income"], ["salary", "wages", "payroll"]],
  [["transport", "travel"], ["at hop", "train", "bus", "parking", "fuel", "uber"]],
  [["dining", "food", "restaurant"], ["restaurant", "cafe", "coffee", "takeaway", "uber eats", "dining"]],
  [["utilities", "bills"], ["water bill", "internet", "phone bill", "gas bill"]],
];

/** List the available default keyword mappings so users can create explicit overrides. */
export function automaticCategoryRules(categories: Category[]) {
  return keywords.flatMap(([names, words]) => {
    const category = names.map(name => categories.find(c => normalizeMerchant(c.name) === name)).find(Boolean);
    return category ? words.map(phrase => ({phrase, categoryId:category.categoryId})) : [];
  });
}

/** Rule first, AI suggestion second, local keyword detection last. Only use real API category IDs. */
export function detectCategory(description: string | null, suggestion: string | null, categories: Category[], rules: CategoryRule[]): CategoryMatch {
  const text = normalizeMerchant(description ?? "");
  const matchingRules = rules.filter(rule => matches(text, rule.phrase) && categories.some(c => c.categoryId === rule.categoryId))
    .sort((a,b) => normalizeMerchant(b.phrase).length - normalizeMerchant(a.phrase).length);
  const rule = matchingRules[0];
  if (rule) {
    const category = categories.find(c => c.categoryId === rule.categoryId)!;
    return {categoryId:category.categoryId, name:category.name, source:"rule"};
  }
  const ai = suggestion ? categories.find(c => normalizeMerchant(c.name) === normalizeMerchant(suggestion)) : undefined;
  if (ai) return {categoryId:ai.categoryId, name:ai.name, source:"ai"};
  // Match the most specific keywords first (e.g. Uber Eats before Uber).
  const found = automaticCategoryRules(categories).filter(rule => matches(text,rule.phrase))
    .sort((a,b) => b.phrase.length - a.phrase.length)[0];
  if (found) return {categoryId:found.categoryId, name:categories.find(c => c.categoryId === found.categoryId)!.name, source:"automatic"};
  return {categoryId:null, name:null, source:"none"};
}

const storageKey = (userId: number) => "ledger.category-rules." + userId;

/** Browser-local rules are isolated by signed-in user ID until backend rule endpoints exist. */
export function readCategoryRules(userId: number): CategoryRule[] {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(storageKey(userId)) || "[]");
    if (!Array.isArray(raw)) return [];
    return raw.filter(rule => rule && typeof rule.id === "string" && typeof rule.phrase === "string" &&
      normalizeMerchant(rule.phrase) && Number.isInteger(rule.categoryId) && rule.categoryId > 0);
  } catch { return []; }
}

export function saveCategoryRules(userId: number, rules: CategoryRule[]) {
  localStorage.setItem(storageKey(userId), JSON.stringify(rules));
}

export function upsertCategoryRule(rules: CategoryRule[], rule: CategoryRule) {
  const phrase = rule.phrase.trim();
  if (!normalizeMerchant(phrase)) throw new Error("Enter a transaction name or merchant phrase.");
  if (!Number.isInteger(rule.categoryId) || rule.categoryId <= 0) throw new Error("Choose a category.");
  if (rules.some(row => row.id !== rule.id && normalizeMerchant(row.phrase) === normalizeMerchant(phrase)))
    throw new Error("A matching rule already exists. Edit that rule instead.");
  const next = {...rule,phrase};
  // Editing preserves the rule identity and order instead of appending a duplicate.
  return rules.some(row => row.id === rule.id)
    ? rules.map(row => row.id === rule.id ? next : row)
    : [...rules, next];
}
