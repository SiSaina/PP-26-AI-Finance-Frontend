/** Provides the signed-in user and guards private feature content. */
"use client";

import { createContext, useContext, type ReactNode } from "react";
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import type { UserResponse } from "@/models/api";
import { signOut } from "@/services/session.service";

export const Session = createContext<{ user: UserResponse | null; error: string }>({ user: null, error: "" });

// Guard private content inside each page so the layout always renders the route segment.
export function RequireSession({ children, title }: { children: ReactNode; title?: string }) {
  const { user, error } = useContext(Session);
  if (error) return <div role="alert">{error} <button onClick={() => location.reload()}>Retry</button> <button onClick={signOut}>Sign out</button></div>;
  if (!user) return title ? <>
    <PageHeader title={title}/>
    <section className="sheet">
      <p>Sign in to view and manage your {title.toLowerCase()}.</p>
      <Link className="record-primary mt-4" href="/login">Log in</Link>
    </section>
  </> : <p role="status">Checking session…</p>;
  return children;
}

export function useSession() {
  return useContext(Session);
}

export function useUser() {
  const { user } = useContext(Session);
  if (!user) throw new Error("Sign in to continue.");
  return user;
}

