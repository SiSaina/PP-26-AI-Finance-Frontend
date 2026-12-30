/** Provides a single import location for frontend service functions and hooks. */
/** Open the backend documentation using the configured server address. */
export { documentationUrl } from "@/services/finance-api";

/** Manage sessions and accounts, scan with per-request AI credentials, and import, update or delete transactions. */
export { financeApi } from "@/services/finance-api";

/** Domain-specific REST services share the same HTTP client. */
export { authService } from "@/services/auth.service";
export { accountService } from "@/services/account.service";
export { transactionService } from "@/services/transaction.service";
export { categoryService } from "@/services/category.service";
export { aiService } from "@/services/ai.service";
/** Download the selected section and period as a backend-generated PDF. */
export { reportService } from "@/services/report.service";
/** Record salary, configure allocation plans, confirm internal transfers and export salary reports. */
export { salaryService } from "@/services/salary.service";

/** Load owned bank accounts and refresh balances when transactions change. */
export { useAccounts } from "@/hooks/useAccounts";

/** Compare the backend's advertised routes and HTTP methods with the frontend calls. */
export { testCompatibility } from "@/services/finance-api";

/** Summarise actual account balances and recorded spending by currency. */
export { accountBalances, spendingByCategory } from "@/utils/finance";

/** Client hook that reads saved profile settings and updates when they change. */
export { useProfileSettings } from "@/hooks/useProfileSettings";

/**
 * Saves the supplied profile fields in this browser and notifies subscribed components.
 * Throws if the browser cannot write to local storage.
 */
export { saveProfileSettings } from "@/hooks/useProfileSettings";

/** Returns the first two name initials for the profile avatar, such as "SL". */
export { initials } from "@/hooks/useProfileSettings";

/** Check for a tab session or clear it and return to login. */
export { hasSession, signOut } from "@/services/finance-api";

/** Build editable statement rows and validate the selected transactions for import. */
export { reviewRows, confirmedRows } from "@/features/scan/utils/statement-review";

/** Read or save the AI provider, model and key for the current authenticated tab. */
export { readExtractionSettings, saveExtractionSettings } from "@/services/finance-api";
export { useExtractionSettings } from "@/hooks/useExtractionSettings";

/** Calculate weekly and monthly report periods and group actual transactions by currency and expense category. */
export { todayInNewZealand, reportPeriod, latestSunday, shiftPeriod, reportRows, reportTotals, monthlyExpenses } from "@/features/reports/utils/reports";

/** Open the selected report in the browser's Save as PDF print dialog. */
export { exportReportPdf } from "@/features/reports/utils/report-pdf";

/** Read, save and apply per-user merchant category matching rules. */
export { detectCategory, readCategoryRules, saveCategoryRules, upsertCategoryRule, normalizeMerchant, automaticCategoryRules } from "@/features/categories/utils/category-rules";

/** Shared financial, transaction and category data hooks. */
export { useFinancialData } from "@/hooks/useFinancialData";
export { useTransactions } from "@/hooks/useTransactions";
export { useCategories } from "@/hooks/useCategories";

/** Shared appearance toggling and mutation feedback. */
export { useTheme } from "@/hooks/useTheme";
export { useProcess } from "@/hooks/useProcess";
