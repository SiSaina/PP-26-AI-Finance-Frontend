/** Renders the shared FinSight AI brand link. */
import Link from "next/link";
import { APP_NAME } from "@/config/brand";

export function Wordmark({ href, className, label = APP_NAME + " home" }: { href: string; className: string; label?: string }) {
  return <Link href={href} className={className} aria-label={label}>
    <svg width="32" height="32" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true"><path d="M0 28 10 4h6L6 28zm9 0L19 4h6L15 28zm9 0 6-14h6l-6 14z"/></svg>
    <span>{APP_NAME}</span>
  </Link>;
}
