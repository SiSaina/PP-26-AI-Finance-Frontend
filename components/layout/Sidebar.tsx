/** Renders the sidebar navigation, active route and account controls. */
"use client";

import { Wordmark } from "@/components/layout/Wordmark";
import Link from "next/link";
import { Icon, type IconName } from "@/components/ui/Icon";
import { initials, signOut } from "@/context/AppContext";

const pages = {
  Dashboard: "dashboard", Accounts: "wallet", Transactions: "transfer",
  "Scan statement": "scan", Reports: "report", "Salary management": "briefcase", Profile: "user", Settings: "settings", Support: "help",
} satisfies Record<string, IconName>;
export type Section = keyof typeof pages;

export const routes = {
  Dashboard: "/dashboard", Accounts: "/accounts", Transactions: "/transactions",
  "Scan statement": "/scan", Reports: "/reports", "Salary management": "/salary", Profile: "/profile", Settings: "/settings", Support: "/support",
} satisfies Record<Section, string>;

const groups: {label: string; sections: Section[]}[] = [
  {label: "Workspace", sections: ["Dashboard", "Accounts", "Transactions", "Scan statement"]},
  {label: "Personal", sections: ["Profile", "Salary management", "Reports"]},
  {label: "Application", sections: ["Settings", "Support"]},
];

export function Rail({ username, pathname }: { username?: string; pathname: string }) {
  const settings = pathname === "/settings" || pathname.startsWith("/settings/");
  return <aside className="ledger-rail">
    <Wordmark href={settings ? "/settings" : "/dashboard"} className="wordmark" label={settings ? "Settings home" : undefined}/>
    <nav aria-label="Finance">
      {settings ? <>
        <small>Settings</small>
        <Link href="/settings" aria-label="Settings overview" title="Settings overview" aria-current={pathname === "/settings" ? "page" : undefined}><Icon name="settings"/><span>Overview</span></Link>
        <Link href="/settings/ai-provider" title="AI provider" aria-label="AI provider" aria-current={pathname === "/settings/ai-provider" ? "page" : undefined}><Icon name="settings"/><span>AI provider</span></Link>
        <Link href="/settings/categories" title="Categories" aria-label="Categories" aria-current={pathname === "/settings/categories" ? "page" : undefined}><Icon name="pie"/><span>Categories</span></Link>
        <small>Navigation</small>
        <Link href="/dashboard" aria-label="Back to workspace" title="Back to workspace"><Icon name="arrow-left"/><span>Back to workspace</span></Link>
      </> : <>
      {groups.map(group => <div className="rail-group" key={group.label}>
        <small>{group.label}</small>
        {group.sections.map(page => <Link key={page} href={routes[page]} title={page} aria-label={page}
          aria-current={pathname === routes[page] || (page === "Salary management" && pathname.startsWith("/salary/")) ? "page" : undefined}><Icon name={pages[page]}/><span>{page}</span></Link>)}
      </div>)}
      </>}
    </nav>
    <footer>
      {username && <div><b>{initials(username)}</b><span>{username}<em>Signed in</em></span></div>}
      {!username ? <Link href="/login" title="Log in"><Icon name="exit"/><span>Log in</span></Link> :
        <button onClick={signOut} aria-label="Sign out" title="Sign out"><Icon name="exit"/><span>Sign out</span></button>}
    </footer>
  </aside>;
}
