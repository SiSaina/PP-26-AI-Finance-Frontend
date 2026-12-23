/** Applies the theme, handles session-aware layouts and displays the navigation. */
"use client";

import type { ReactNode } from "react";
import { Session } from "@/context/SessionContext";
import { useAuth } from "@/hooks/useAuth";
import { Rail } from "./Sidebar";
import { SiteFooter } from "./SiteFooter";
import { usePathname } from "next/navigation";
import { useProfileSettings } from "@/context/AppContext";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { appearance } = useProfileSettings();
  const authPage = pathname === "/login" || pathname === "/register";
  const scan = pathname === "/scan";

  const { user, error } = useAuth(authPage, scan);

  if (authPage) return <main className="app-shell auth-shell" data-theme={appearance}>{children}</main>;

  return (
    <div className="app-shell review" data-theme={appearance}>
      <a href="#main-content" className="skip-link">Skip to content</a>
      <Rail username={user?.username} pathname={pathname} />
      <main id="main-content" className="ledger-main" tabIndex={-1}><Session.Provider value={{ user, error }}>{children}</Session.Provider><SiteFooter/></main>
    </div>
  );
}
