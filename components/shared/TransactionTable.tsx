/** Shared transaction table used by saved history and reports. */
import { DataTable } from "@/components/ui/DataTable";
import type { BankAccount } from "@/models/bankAccount";
import type { ReportAccount, ReportEntry } from "@/models/report";
import { accountLabel, formatAmount, formatDate } from "@/utils/format";

type TransactionRow = ReportEntry & { account?: ReportAccount; currency?: string; salaryPaymentId?: number|null; accountTransferId?: number|null };

export function TransactionTable<Row extends TransactionRow>({ rows, accounts = [], onEdit, onDelete, report = false, emptyMessage = "No transactions found." }: {
  rows: Row[];
  accounts?: BankAccount[];
  onEdit?: (row: Row) => void;
  onDelete?: (row: Row) => void;
  report?: boolean;
  emptyMessage?: string;
}) {
  if (!rows.length) return <p className="records-empty">{emptyMessage}</p>;
  return <DataTable>
    <thead><tr><th>Date</th><th>Description</th><th>Account</th><th>Category</th><th className="number-cell">Amount</th>{(onEdit || onDelete) && <th>Actions</th>}</tr></thead>
    <tbody>{rows.map(row => {
      const account = row.account ?? accounts.find(a => a.bankAccountId === row.bankAccountId);
      return <tr key={row.transactionId}>
        <td>{report ? formatDate(row.date) : row.date.slice(0, 10)}</td>
        <td><strong>{row.description || "No description"}</strong></td>
        <td>{account ? accountLabel(account) : "Account #" + row.bankAccountId}</td>
        <td>{row.isTransferPrincipal?"Internal transfer":row.category?.name || "Uncategorised"}</td>
        <td className="number-cell"><strong>{row.amount > 0 ? "+" : ""}{formatAmount(row.amount)} {row.currency ?? account?.currency}</strong></td>
        {(onEdit || onDelete) && <td>{row.salaryPaymentId!=null||row.accountTransferId!=null?<span>Managed by Salary / Transfer</span>:<div className="record-actions">
          {onEdit && <button type="button" onClick={() => onEdit(row)} aria-label={"Edit transaction: " + (row.description || row.transactionId)}>Edit</button>}
          {onDelete && <button type="button" onClick={() => onDelete(row)}>Delete</button>}
        </div>}</td>}
      </tr>;
    })}</tbody>
  </DataTable>;
}
