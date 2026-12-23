/** Displays the AI provider settings only to an authenticated user. */
"use client";

import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Icon } from "@/components/ui/Icon";
import { RequireSession, useSession } from "@/context/SessionContext";
import { AiSettings } from "./AiSettings";

export function AiProviderView() {
  const { user, error } = useSession();
  return <>
    <PageHeader title="AI provider" eyebrow="Settings"/>
    {!user && !error ? <section className="sheet ai-sign-in">
      <span className="ai-provider-icon"><Icon name="scan" width={28} height={28}/></span>
      <h2>Connect your AI provider</h2>
      <p className="records-empty">Sign in to configure the model and API key used for statement extraction.</p>
      <Link href="/login" className="record-primary">Log in <Icon name="arrow-up-right" width={16}/></Link>
    </section> : <RequireSession>
      <div className="ai-provider-layout">
        <AiSettings key={user?.userId}/>
        <aside className="sheet ai-provider-help">
          <span className="ai-provider-icon"><Icon name="scan" width={28} height={28}/></span>
          <h2>Before you scan</h2>
          <ol><li>Choose your AI provider and a vision-capable model.</li><li>Paste your own API key and save the settings.</li><li>Upload a statement and review the extracted transactions before importing.</li></ol>
          <p>Usage charges depend on your AI provider.</p>
          <Link className="record-primary" href="/scan">Scan statement <Icon name="arrow-up-right" width={16}/></Link>
          <Link className="ai-help-link" href="/support">View setup instructions <Icon name="chevron-right" width={16}/></Link>
        </aside>
      </div>
    </RequireSession>}
  </>;
}

