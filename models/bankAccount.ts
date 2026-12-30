/** Defines the bank account model and mutually exclusive financial sections. */
export type AccountSection = "everyday" | "salary";
export const accountSections = ["everyday", "salary"] as const;

export function sectionLabel(section: AccountSection) {
  return section === "salary" ? "Salary" : "Everyday";
}

export function parseSection(value: unknown): AccountSection {
  return value === "salary" ? "salary" : "everyday";
}

export type BankAccount = {
  bankAccountId: number;
  section: AccountSection;
  /** Optional user-friendly name; null for existing unnamed accounts. */
  accountName: string | null;
  accountNumber: string | null;
  /** Optional bank-provided metadata. Custom account types are supported. */
  accountType: string | null;
  bankName: string | null;
  /** Annual percentage, e.g. 4.5 means 4.5% p.a. Null or zero disables credits. */
  savingsInterestRate: number | null;
  /** Backend-managed scheduled date (YYYY-MM-DD), not an editable field. */
  nextSavingsInterestDate: string | null;
  /** Opening amount entered by the user; unavailable on older API responses. */
  initialBalance?: number | null;
  /** Current saved balance after transactions. */
  balance: number;
  currency: string | null;
};
