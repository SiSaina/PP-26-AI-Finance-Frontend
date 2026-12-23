/** Defines the bank account model matching the backend. */
export type BankAccount = {
  bankAccountId: number;
  accountNumber: string | null;
  /** Opening amount entered by the user; unavailable on older API responses. */
  initialBalance?: number | null;
  /** Current saved balance after transactions. */
  balance: number;
  currency: string | null;
};
