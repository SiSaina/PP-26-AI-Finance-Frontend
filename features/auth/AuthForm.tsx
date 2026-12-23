/** Shared authentication form for login and registration interface
 * submits credentials and restores the requested page. */
"use client";

import { APP_NAME } from "@/config/brand";
import { useTheme } from "@/hooks/useTheme";
import { Wordmark } from "@/components/layout/Wordmark";
import { SiteFooter } from "@/components/layout/SiteFooter";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { authService } from "@/context/AppContext";
import { Icon } from "@/components/ui/Icon";
import "./auth-form.css";

export function AuthForm({ register = false }: { register?: boolean }) {
  const { appearance, toggleTheme } = useTheme();

  return <div className="auth-layout">
    <header className="auth-header">
      <Wordmark href="/dashboard" className="auth-brand"/>
      <div className="auth-navigation">
        <Link href="/dashboard"><Icon name="arrow-left" width="16" height="16"/> Dashboard</Link>
        <button type="button" className="auth-theme" title="Switch theme" aria-label="Switch theme" onClick={toggleTheme}>
          <Icon name={appearance === "dark" ? "sun" : "moon"}/>
        </button>
      </div>
    </header>
    <div className="auth-main">
      <aside className="auth-intro">
        <div className="auth-intro-content">
          <h2>Know where your money goes.</h2>
          <p>Manage your accounts, scan bank statements and keep track of weekly and monthly spending.</p>
        </div>
      </aside>
      <section className="auth-form-panel">
        <Suspense fallback={<p role="status">Loading form...</p>}><Credentials register={register}/></Suspense>
      </section>
    </div>
    <SiteFooter/>
  </div>;
}

function Credentials({ register }: { register: boolean }) {
  const scan = useSearchParams().get("next") === "scan";
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const title = register ? "Create your account." : "Welcome back.";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    const credentials = { email: String(form.get("email")).trim(), password: String(form.get("password")) };
    setBusy(true);
    setMessage("");
    let created = false;
    try {
      if (register) {
        await authService.register({ ...credentials, username: String(form.get("username")).trim() });
        created = true;
      }
      await authService.login(credentials);
      window.location.replace(scan ? "/scan" : "/dashboard");
    } catch (error) {
      setMessage((created ? "Registration succeeded. Log in separately. " : "") +
        (error instanceof Error ? error.message : "Request failed."));
      setBusy(false);
    }
  }

  return <div className="auth-form-content">
    <div className="auth-heading">
      <h1>{title}</h1>
      <p>{scan ? (register ? "Create an account to scan a bank statement." : "Sign in to scan a bank statement.") : register ? "Start tracking your personal finances." : "Log in to manage your personal finances."}</p>
    </div>
    <form onSubmit={submit} aria-busy={busy}>
      <fieldset disabled={busy} className="auth-fields">
        {register && <label>Username
          <input required name="username" autoComplete="username" minLength={3} maxLength={50} placeholder="Your username" aria-describedby="username-hint"/>
          <small id="username-hint">3-50 characters; letters, numbers, dots, underscores or hyphens.</small>
        </label>}
        <label>Email address<input required type="email" name="email" autoComplete="email" maxLength={254} placeholder="you@example.com"/></label>
        <div className="auth-field"><label htmlFor="auth-password">Password</label>
          <div className="auth-password">
            <input id="auth-password" required type={showPassword ? "text" : "password"} name="password" autoComplete={register ? "new-password" : "current-password"} placeholder={register ? "Create a password" : "Enter your password"}/>
            <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword(value => !value)}>{showPassword ? "Hide" : "Show"}</button>
          </div>
        </div>
        {message && <p className="auth-error" role="alert">{message}</p>}
        <button type="submit" className="auth-submit">{busy ? "Please wait..." : register ? "Create account" : "Log in"}{!busy && <Icon name="arrow-up-right" width="18" height="18"/>}</button>
      </fieldset>
    </form>
    <p className="auth-alternate">
      {register ? "Already have an account?" : "New to " + APP_NAME + "?"}{" "}
      <Link href={(register ? "/login" : "/register") + (scan ? "?next=scan" : "")}>{register ? "Log in" : "Create an account"}</Link>
    </p>
  </div>;
}
