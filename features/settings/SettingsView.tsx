/** Displays the settings overview and links to AI provider and category management. */
import { PageHeader } from "@/components/layout/PageHeader";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import "./settings-overview.css";

export function SettingsView() {
  return <>
    <PageHeader title="Settings" eyebrow="Personalisation"/>
    <section className="settings-card-grid" aria-label="Settings sections">
      <Link className="sheet settings-card" href="/settings/ai-provider">
        <div className="settings-card-top"><span className="settings-card-icon"><Icon name="scan" width={26} height={26}/></span><span className="settings-card-arrow"><Icon name="arrow-up-right"/></span></div>
        <h2>AI provider</h2><p>Configure your AI extraction provider, vision model and API key.</p>
        <span className="settings-card-action">Manage AI provider <Icon name="chevron-right" width={16}/></span>
      </Link>
      <Link className="sheet settings-card" href="/settings/categories">
        <div className="settings-card-top"><span className="settings-card-icon"><Icon name="pie" width={26} height={26}/></span><span className="settings-card-arrow"><Icon name="arrow-up-right"/></span></div>
        <h2>Categories</h2><p>Manage transaction categories and merchant matching rules.</p>
        <span className="settings-card-action">Manage categories <Icon name="chevron-right" width={16}/></span>
      </Link>
    </section>
  </>;
}

