/** Reusable Everyday / Salary selector for financial views. */
"use client";

import { accountSections, sectionLabel, type AccountSection } from "@/models/bankAccount";

export function SectionTabs({ section, onChange, disabled = false }: {
  section: AccountSection; onChange: (section: AccountSection) => void; disabled?: boolean;
}) {
  return <div className="section-tabs" role="group" aria-label="Financial section">
    {accountSections.map(item => <button type="button" key={item} disabled={disabled}
      aria-pressed={section === item} onClick={() => onChange(item)}>{sectionLabel(item)}</button>)}
  </div>;
}
