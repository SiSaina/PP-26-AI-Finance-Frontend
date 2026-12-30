/** Defines TypeScript contracts for backend API requests and responses. */
import type { BankAccount } from "./bankAccount";
import type { Transaction } from "./transaction";

export type BankAccountRequest = Pick<BankAccount, "accountName" | "accountNumber" | "accountType" | "bankName" | "savingsInterestRate" | "balance" | "currency" | "section">;
export type TransactionEntryInput = Pick<Transaction, "date" | "description" | "amount" | "categoryId">;
export type TransactionEntryRequest = TransactionEntryInput & { affectsBalance?: boolean | null };
export type TransactionCreateRequest = TransactionEntryRequest & { bankAccountId: number };
export type TransactionImportRequest = { bankAccountId: number; affectsBalance: boolean; transactions: TransactionEntryRequest[] };
export type LoginRequest = { email: string; password: string };
export type RegisterRequest = LoginRequest & { username: string };
export type UserResponse = { userId: number; username: string; email: string };
export type LoginResponse = {
  tokenType: string;
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
};

export type ExtractedTransaction = {
  date: string | null;
  description: string | null;
  amount: number | null;
  categoryName: string | null;
  confidence: number | null;
};

export type ExtractionCredentials = {
  provider: "gemini" | "openai" | "anthropic";
  model: string;
  apiKey: string;
};

export type ImageExtractionResponse = {
  imageId: number;
  bankAccountId: number;
  transactions: ExtractedTransaction[];
  detectedBalance: number | null;
  detectedCurrency: string | null;
  warnings: string[];
};

/** Source metadata is retained for combined screenshot reviews. */
export type ImageBatchSource = {
  imageId: number;
  imageNumber: number;
  detectedBalance: number | null;
  detectedCurrency: string | null;
};

export type BatchExtractedTransaction = ExtractedTransaction & {
  imageId: number;
  imageNumber: number;
  possibleDuplicate: boolean;
};

export type ImageBatchExtractionResponse = {
  bankAccountId: number;
  images: ImageBatchSource[];
  transactions: BatchExtractedTransaction[];
  warnings: string[];
};
