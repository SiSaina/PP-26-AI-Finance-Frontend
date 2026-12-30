/** Compatibility facade: combines domain services without implementing HTTP requests. */
import { authService } from "./auth.service.ts";
import { accountService } from "./account.service.ts";
import { transactionService } from "./transaction.service.ts";
import { categoryService } from "./category.service.ts";
import { aiService } from "./ai.service.ts";
import { diagnosticsService } from "./diagnostics.service.ts";
import { reportService } from "./report.service.ts";
import { salaryService } from "./salary.service.ts";

export const financeApi = {
  ...authService, ...accountService, ...transactionService, ...categoryService, ...aiService, ...diagnosticsService, ...reportService,
  salary: salaryService,
};

export { documentationUrl } from "./api-client.ts";
export { testCompatibility } from "./diagnostics.service.ts";
export { hasSession, signOut, readExtractionSettings, saveExtractionSettings, extractionSettingsSnapshot, subscribeExtractionSettings, normalizeExtractionCredentials } from "./session.service.ts";
