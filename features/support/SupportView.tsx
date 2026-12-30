/** Presents the ordered quick-start guide, optional workflows and troubleshooting. */
import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Icon } from "@/components/ui/Icon";
import { APP_NAME } from "@/config/brand";
import { GuideCard } from "./components/GuideCard";
import { gettingStarted, optionalGuides } from "./guides";

const questions = [
  {question: "Why don't my balances match my bank?", answer: "Choose Import new transactions only for amounts not already reflected in your saved balance. Choose Import historical transactions for entries that are already reflected in it. Otherwise they will be counted twice. Check your starting balance and review your saved transactions before importing. Refresh Accounts to retrieve the latest saved balance."},
  {question: "What if the AI scan fails?", answer: "Check that you have saved a valid API key and vision-capable model in Settings > AI provider. Make sure the screenshot is clear, within the size limit and uses a supported file type. You may also need to check your provider's usage limits or billing. Manual entry is still available."},
  {question: "Can I edit an extracted transaction?", answer: "Yes. Edit the date, amount, description or category during the scan review, before importing. You can also remove rows or deselect them. For an already saved transaction, use Edit in Transactions. Saving requires the backend transaction update endpoint to be available."},
  {question: "Why does a report display my current balance instead of a historical closing balance?", answer: "Reports show the latest saved bank account balance, regardless of the selected reporting period. Income and expenses are calculated from the transactions recorded within that period. Currencies are not combined or converted."},
  {question: "Why can't the application connect to the backend?", answer: "For a local installation, start your ASP.NET Core backend and check that SQL Server is running. Refresh the page after the backend is ready. If requests still fail, check the configured API URL, launch profile and browser HTTPS/CORS settings."},
];

export function SupportView() {
  return <>
    <PageHeader title="Support" eyebrow="Help centre"/>
    <div className="support-view">
      <section className="sheet support-intro">
        <div>
          <h2>Get started with {APP_NAME}.</h2>
          <p>Follow the five steps in order. Select a card to reveal its instructions.</p>
          <div className="record-actions"><Link className="record-primary" href="/accounts">Get started <Icon name="arrow-up-right" width={16}/></Link><a className="record-secondary" href="#support-faq">Troubleshooting</a></div>
        </div>
        <div className="support-intro-side">
          <Icon name="scan" width={32} height={32}/>
          <strong>Returning users</strong>
          <span>Already set up? Just follow these three steps whenever you have new transactions.</span>
          <div className="support-flow"><span>Scan</span><Icon name="chevron-right" width={14}/><span>Review</span><Icon name="chevron-right" width={14}/><span>Import</span></div>
          <Link className="support-scan-link" href="/scan">Scan statement <Icon name="arrow-up-right" width={16}/></Link>
        </div>
      </section>
      <section className="support-section" aria-labelledby="getting-started-title">
        <h2 id="getting-started-title">Getting started</h2>
        <div className="support-guide-list">
          {gettingStarted.map((guide, index) => <GuideCard key={guide.title} guide={guide} number={index + 1}/>)}
        </div>
      </section>
      <section className="support-section" aria-labelledby="optional-title">
        <h2 id="optional-title">Optional — get more out of {APP_NAME}</h2>
        <div className="support-guide-list">
          {optionalGuides.map((guide, index) => <GuideCard key={guide.title} guide={guide} number={gettingStarted.length + index + 1}/>)}
        </div>
      </section>
      <div className="support-help-grid">
      <section className="sheet support-faq" id="support-faq">
        <h2>Frequently asked questions</h2>
        {questions.map(item => <details key={item.question}><summary>{item.question}<Icon name="chevron-down" width={18}/></summary><p>{item.answer}</p></details>)}
      </section>
      <section className="sheet support-privacy"><Icon name="lock" width={28} height={28}/><h2>Privacy and imports</h2><p>Your bank screenshots are sent by the backend to the AI provider you choose. Use your own API key, review the extracted information and avoid uploading sensitive information that is not required for transaction extraction. Provider charges and data handling depend on your chosen provider.</p></section>
      </div>
    </div>
  </>;
}

