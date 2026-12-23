/** Protects the Transactions route and displays the transaction manager. */
import { RequireSession } from "@/context/SessionContext";
import { Transactions } from "@/features/transactions/TransactionsView";

export const metadata = { title: "Transactions" };

export default function TransactionsPage() {
  return <RequireSession title="Transactions"><Transactions/></RequireSession>;
}
