/** Defines the root layout, site metadata, global styles and shared application shell. */
import { APP_NAME } from "@/config/brand";
import type { Metadata } from "next";
import { AppShell } from "@/components/layout/AppShell";
import "./globals.css";
import "./ledger.css";
import "@/styles/records.css";
import "@/styles/notifications.css";
import "@/styles/footer.css";
import "@/styles/polish.css";

export const metadata: Metadata = {
  title: { default: APP_NAME + " | Personal Finance", template: "%s | " + APP_NAME },
  description: "A personal finance dashboard for tracking balances, cash flow and spending.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-NZ">
      <body><AppShell>{children}</AppShell></body>
    </html>
  );
}
