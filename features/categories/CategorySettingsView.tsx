/** Manages transaction categories and merchant category-matching rules. */
"use client";

import { DataTable } from "@/components/ui/DataTable";
import { useCategoryManager } from "./hooks/useCategoryManager";
import Link from "next/link";
import { RequireSession, useSession } from "@/context/SessionContext";
import { normalizeMerchant } from "@/context/AppContext";
import { CategoryFormPopup } from "@/components/forms/CategoryFormPopup";
import { CategoryRulePopup } from "@/components/forms/CategoryRulePopup";
import { ProcessPopup } from "@/components/ui/ProcessPopup";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";

export function CategorySettings() {
  const { user, error } = useSession();
  if (!user && !error) return <section className="sheet settings-overview">
    <h2>Manage your categories</h2><p>Sign in to view categories and set matching rules.</p><Link className="record-primary" href="/login">Log in</Link>
  </section>;
  return <RequireSession><Manager key={user?.userId}/></RequireSession>;
}

function Manager() {
  const { categories, rules, categoryForm, setCategoryForm, ruleForm, setRuleForm, deleteTarget, setDeleteTarget,
    error, ruleError, ruleFilter, setRuleFilter, rulesSection, process, visibleRules, defaults, refresh, saveCategory,
    saveRule, remove, openRule, manageRules } = useCategoryManager();

  return <div className="category-settings">
    <section className="sheet">
      <div className="sheet-title"><h2>Categories {categories && "(" + categories.length + ")"}</h2>
        <div className="record-actions"><button className="record-secondary" onClick={() => refresh()}>Refresh</button><button className="record-primary" disabled={!categories} onClick={() => setCategoryForm({category:null})}>+ Create category</button></div>
      </div>
      <p className="settings-note">Manage your categories and the transaction matching rules assigned to each category.</p>
      {error && <p role="alert" className="records-error">{error}</p>}
      {!categories && !error && <p role="status">Loading categories…</p>}
      {categories?.length === 0 && <p className="records-empty">No categories found.</p>}
      {!!categories?.length && <DataTable>
        <thead><tr><th>Category</th><th>Matching rules</th><th>Actions</th></tr></thead>
        <tbody>{categories.map(category => <tr key={category.categoryId}>
          <td><strong>{category.name}</strong></td><td>{rules.filter(rule => rule.categoryId === category.categoryId).length}</td>
          <td><div className="record-actions"><button onClick={() => manageRules(category.categoryId)}>Manage rules</button><button onClick={() => openRule(null,category.categoryId)}>Add rule</button><button onClick={() => setCategoryForm({category})}>Edit category</button><button onClick={() => setDeleteTarget({category})}>Delete</button></div></td>
        </tr>)}</tbody>
      </DataTable>}
    </section>
    <section className="sheet" ref={rulesSection} tabIndex={-1} aria-label="Transaction matching rules">
      <div className="sheet-title"><h2>Transaction matching rules ({visibleRules.length})</h2><button className="record-primary" disabled={!categories?.length} onClick={() => openRule(null,ruleFilter ?? undefined)}>+ Create rule</button></div>
      <p className="settings-note">Edit a rule to change its transaction name or assigned category. Rules override AI suggestions and automatic detection on new transactions. They are stored in this browser; existing transactions remain unchanged.</p>
      <label className="rule-filter">Show rules for <select value={ruleFilter ?? "all"} onChange={event => setRuleFilter(event.target.value === "all" ? null : Number(event.target.value))}>
        <option value="all">All categories</option>
        {categories?.map(category => <option key={category.categoryId} value={category.categoryId}>{category.name}</option>)}
      </select></label>
      {!visibleRules.length ? <p className="records-empty">{ruleFilter === null ? "No rules yet. For example, assign Pak N Save to Groceries or Blackstone to Rent." : "No matching rules for this category. Create a rule or select another category."}</p> :
        <DataTable>
          <thead><tr><th>Transaction name contains</th><th>Category</th><th>Actions</th></tr></thead>
          <tbody>{visibleRules.map(rule => {
            const category = categories?.find(c => c.categoryId === rule.categoryId);
            return <tr key={rule.id}><td><strong>{rule.phrase}</strong></td><td>{category?.name ?? (categories ? "Category missing — inactive" : "Loading category…")}</td>
              <td><div className="record-actions"><button className="record-secondary" disabled={!categories?.length} onClick={() => openRule(rule)}>Edit rule</button><button onClick={() => setDeleteTarget({rule})}>Delete rule</button></div></td></tr>;
          })}</tbody>
        </DataTable>}
    </section>
    {!!defaults.length && <section className="sheet">
      <details>
        <summary className="rule-defaults-summary">Automatic detection defaults ({defaults.length})</summary>
        <p className="settings-note">Change the category of a default keyword by saving a matching rule. Your rule takes priority over the default and AI suggestions.</p>
        <DataTable>
          <thead><tr><th>Keyword</th><th>Default category</th><th>Your override</th><th>Action</th></tr></thead>
          <tbody>{defaults.map(item => {
            const existing = rules.find(rule => normalizeMerchant(rule.phrase) === normalizeMerchant(item.phrase));
            const defaultCategory = categories?.find(category => category.categoryId === item.categoryId);
            const override = categories?.find(category => category.categoryId === existing?.categoryId);
            return <tr key={item.phrase}><td>{item.phrase}</td><td>{defaultCategory?.name}</td><td>{override?.name ?? (existing ? "Category missing" : "None")}</td>
              <td><button className="record-secondary" onClick={() => openRule(existing ?? null,item.categoryId,item.phrase)}>{existing ? "Edit override" : "Change category"}</button></td></tr>;
          })}</tbody>
        </DataTable>
      </details>
    </section>}
    {categoryForm && <CategoryFormPopup category={categoryForm.category} busy={process.busy} onClose={() => setCategoryForm(null)} onSave={saveCategory}/>}
    {ruleForm && categories && <CategoryRulePopup rule={ruleForm.rule} categoryId={ruleForm.categoryId} phrase={ruleForm.phrase} categories={categories} busy={process.busy} error={ruleError} onClose={() => setRuleForm(null)} onSave={saveRule}/>}
    {deleteTarget && <ConfirmDialog title={"Delete " + ("category" in deleteTarget ? "category?" : "rule?")} busy={process.busy} onConfirm={remove} onClose={() => setDeleteTarget(null)}>
      <p>{"category" in deleteTarget ? "Delete " + deleteTarget.category.name + "? The backend determines whether a category in use can be deleted." : "Remove this matching rule? Saved transactions will not change."}</p>
      </ConfirmDialog>}
    <ProcessPopup status={process.status}/>
  </div>;
}
