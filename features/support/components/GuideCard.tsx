/** Reusable numbered help card that expands to reveal instructions. */
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import type { SupportGuide } from "../guides";

export function GuideCard({guide, number}: {guide: SupportGuide; number: number}) {
  return <details className="sheet support-guide">
    <summary>
      <span className="support-step-number">{number}</span>
      <span className="support-guide-title"><span className="support-guide-heading">{guide.title}</span><span className="support-guide-description">{guide.description}</span></span>
      <span className="support-guide-chevron"><Icon name="chevron-down" width={18} height={18}/></span>
    </summary>
    <div className="support-guide-body">
      <ol>{guide.steps.map(step => <li key={step}>{step}</li>)}</ol>
      <Link href={guide.href}>{guide.action}<Icon name="arrow-up-right" width={16}/></Link>
    </div>
  </details>;
}

