/** Describes the ordered onboarding workflow and optional help topics. */
export type SupportGuide = {
  title: string;
  description: string;
  steps: string[];
  href: string;
  action: string;
};

export const gettingStarted: SupportGuide[] = [
  {
    title: "Create bank account",
    description: "Set up the bank account you want to track.",
    steps: [
      "Go to Accounts and select Create account.",
      "Enter an account name or number, currency and initial balance. Use the balance before the transactions you plan to record so those amounts are not counted twice.",
      "Choose an account type, enter the bank name and optionally set the annual savings interest rate. Blank or zero disables interest. The Accounts page displays the estimated monthly credit and backend-scheduled next date.",
      "Save the account. The initial balance stays unchanged while new income and expenses update the current balance.",
    ],
    href: "/accounts",
    action: "Go to accounts",
  },
  {
    title: "Connect your AI provider",
    description: "Configure the AI model that reads your bank screenshots.",
    steps: [
      "Open Settings, then AI provider.",
      "Choose Gemini, OpenAI or Anthropic and select a vision-capable model.",
      "Paste your own provider API key and select Save settings. The settings will lock; select Edit to change the model or key later.",
      "Credentials stay in your authenticated browser tab. If you sign out or close the tab, you may need to enter the key again.",
    ],
    href: "/settings/ai-provider",
    action: "Open AI provider settings",
  },
  {
    title: "Scan a bank statement",
    description: "Upload a screenshot containing the transactions you want to record.",
    steps: [
      "Open Scan statement and choose the destination bank account.",
      "Upload one or more clear PNG, JPEG or WebP screenshots: up to 20, 10 MB each and 50 MB total.",
      "Select Scan screenshots and wait for the combined AI extraction to finish. Scanning alone does not import transactions or update the balance.",
    ],
    href: "/scan",
    action: "Scan statement",
  },
  {
    title: "Review and import",
    description: "Confirm the extracted transactions before saving them.",
    steps: [
      "Review all screenshots together in the transaction table, including possible duplicates. Check dates, descriptions, amounts and categories. Expenses should be negative and income positive.",
      "Edit incorrect information, remove unwanted rows and select only the transactions you want to save.",
      "Choose Import new transactions to update the saved balance, or Import historical transactions to save amounts already included in the balance without changing it.",
      "Select Import selected. Confirmed rows are saved, and only new imports update the balance.",
    ],
    href: "/scan",
    action: "Go to scan statement",
  },
  {
    title: "Done",
    description: "Your transactions are saved and ready to review.",
    steps: [
      "Open Transactions to review the saved entries, or Dashboard to see updated balances and spending.",
      "Next time, reuse your existing bank account. If your AI settings are still saved in the authenticated tab, simply scan a statement, review and import.",
      "If the AI credentials are no longer saved, reconnect your provider first. You do not need to recreate the bank account.",
    ],
    href: "/dashboard",
    action: "View dashboard",
  },
];

export const optionalGuides: SupportGuide[] = [
  {
    title: "Add transactions manually",
    description: "Record new income and expenses without using AI.",
    steps: [
      "Open Transactions and select Create transaction.",
      "Choose an account, date and description. Enter a positive amount for income or a negative amount for spending.",
      "Choose a category or keep automatic detection, then create the transaction.",
      "Deleting a newly recorded transaction reverses its effect on the saved balance.",
    ],
    href: "/transactions",
    action: "Go to transactions",
  },
  {
    title: "Set up categories and rules",
    description: "Improve automatic categorisation using your own merchant rules.",
    steps: [
      "Open Settings, then Categories. Create or edit your categories.",
      "Create a matching rule linking a transaction description to a category, for example Pak N Save to Groceries.",
      "Edit or delete a rule at any time. Rules take priority over automatic suggestions for new entries.",
    ],
    href: "/settings/categories",
    action: "Manage categories",
  },
  {
    title: "Review and export financial reports",
    description: "Check the cash flow and current balances in a weekly or monthly report.",
    steps: [
      "Open Reports and choose Weekly report or Monthly report.",
      "Select a week or month and optionally filter by account. Weekly reports run Monday to Sunday.",
      "Review income, expenses and current balance. Monthly reports group spending into categories such as rent, electricity and everyday expenses.",
      "Select Preview PDF to review the formatted report for all accounts or your selected account, then Download PDF to save the exact preview.",
    ],
    href: "/reports",
    action: "View reports",
  },
  {
    title: "Manage and allocate your salary",
    description: "Plan how your salary is distributed and confirm actual transfers across accounts.",
    steps: [
      "Create a receiving bank account in the Salary section and any destination accounts you need, each with its actual currency.",
      "Open Salary management, then Allocation rules. Assign percentages to destination accounts and save. Any unallocated percentage stays with the source.",
      "In Payments, record a new deposit or link an existing salary transaction to avoid counting it twice.",
      "Open Planned vs actual and confirm each transfer only after it has actually happened. Enter the principal sent, received amount and any additional fee. If both balances already include the transfer, choose historical recording.",
      "Review the Transfers history and select Salary reports. Choose a weekly or monthly period, preview the PDF, then download it.",
    ],
    href: "/salary",
    action: "Open Salary management",
  },
];

