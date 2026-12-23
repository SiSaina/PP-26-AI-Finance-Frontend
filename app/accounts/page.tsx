/** Protects the Accounts route and displays the bank account manager. */
import { RequireSession } from "@/context/SessionContext";
import { AccountManager } from "@/features/accounts/AccountsView";

export const metadata = { title: "Accounts" };

export default function AccountsPage() {
  return <RequireSession title="Accounts"><AccountManager/></RequireSession>;
}
