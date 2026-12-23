/** Coordinates category changes, merchant rules, dialog state and process feedback. */
"use client";

import { useRef, useState } from "react";
import { useUser } from "@/context/SessionContext";
import { useCategories } from "@/hooks/useCategories";
import { useProcess } from "@/hooks/useProcess";
import { categoryService, readCategoryRules, saveCategoryRules, upsertCategoryRule, normalizeMerchant, automaticCategoryRules } from "@/context/AppContext";
import type { Category } from "@/models/category";
import type { CategoryRule } from "../utils/category-rules";

export function useCategoryManager() {
  const { userId } = useUser();
  const { categories, setCategories, error, refresh } = useCategories();
  const [rules, setRules] = useState(() => readCategoryRules(userId));
  const [categoryForm, setCategoryForm] = useState<{ category: Category | null } | null>(null);
  const [ruleForm, setRuleForm] = useState<{rule: CategoryRule | null; categoryId?: number; phrase?: string} | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{category:Category} | {rule:CategoryRule} | null>(null);
  const [ruleError, setRuleError] = useState("");
  const [ruleFilter, setRuleFilter] = useState<number | null>(null);
  const rulesSection = useRef<HTMLElement>(null);
  const process = useProcess();
  const visibleRules = ruleFilter === null ? rules : rules.filter(rule => rule.categoryId === ruleFilter);
  const defaults = automaticCategoryRules(categories ?? []);

  function saveCategory(name: string) {
    if (!categoryForm) return;
    const id = categoryForm.category?.categoryId;
    void process.run("Saving category…", async () => {
      if (categories?.some(c => c.categoryId !== id && normalizeMerchant(c.name) === normalizeMerchant(name))) throw new Error("A category with this name already exists.");
      if (id) await categoryService.updateCategory(id,name);
      else await categoryService.createCategory(name);
      setCategoryForm(null);
      refresh();
      return id ? "Category updated." : "Category created.";
    });
  }

  function saveRule(phrase: string, categoryId: number) {
    if (!ruleForm) return;
    const existing = ruleForm.rule;
    setRuleError("");
    void process.run(existing ? "Updating rule." : "Creating rule.", async () => {
      try {
        if (!categories?.some(category => category.categoryId === categoryId)) throw new Error("Select an existing category.");
        const next = upsertCategoryRule(readCategoryRules(userId), {id:existing?.id ?? crypto.randomUUID(), phrase, categoryId});
        saveCategoryRules(userId,next);
        setRules(next);
        if (ruleFilter !== null) setRuleFilter(categoryId);
        setRuleForm(null);
        return existing ? "Matching rule updated." : "Matching rule created.";
      } catch (err) {
        setRuleError(err instanceof Error ? err.message : "Unable to save rule.");
        throw err;
      }
    });
  }

  function remove() {
    if (!deleteTarget) return;
    const target = deleteTarget;
    void process.run("Deleting…", async () => {
      if ("category" in target) {
        await categoryService.deleteCategory(target.category.categoryId);
        setCategories(current => current?.filter(category => category.categoryId !== target.category.categoryId) ?? null);
        if (ruleFilter === target.category.categoryId) setRuleFilter(null);
        refresh();
        // Retain stale rules visibly so the user can reassign them if needed.
      } else {
        const next = readCategoryRules(userId).filter(rule => rule.id !== target.rule.id);
        saveCategoryRules(userId,next);
        setRules(next);
      }
      setDeleteTarget(null);
      return "Deleted successfully.";
    });
  }

  function openRule(rule:CategoryRule | null, categoryId?:number, phrase?:string) {
    setRuleError("");
    setRuleForm({rule,categoryId,phrase});
  }

  function manageRules(categoryId: number) {
    setRuleFilter(categoryId);
    rulesSection.current?.focus({preventScroll:true});
    rulesSection.current?.scrollIntoView({block:"start"});
  }

  return { categories, rules, categoryForm, setCategoryForm, ruleForm, setRuleForm, deleteTarget, setDeleteTarget,
    error, ruleError, ruleFilter, setRuleFilter, rulesSection, process, visibleRules, defaults, refresh, saveCategory,
    saveRule, remove, openRule, manageRules };
}
