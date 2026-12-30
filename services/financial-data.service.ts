/** Loads one financial section and defensively excludes accounts outside it. */
import { accountService } from "./account.service.ts";
import { transactionService } from "./transaction.service.ts";
import type { AccountSection } from "@/models/bankAccount";

export async function loadSectionFinancialData(section: AccountSection) {
  const [bank, history] = await Promise.all([accountService.accounts(section), transactionService.sectionHistory(section)]);
  const accounts = bank.data.filter(account => account.section === section);
  const ids = new Set(accounts.map(account => account.bankAccountId));
  const transactions = history.data.filter(row => ids.has(row.bankAccountId));
  return {accounts, transactions};
}
