/** Account selection, screenshot upload and extraction controls. */
"use client";

import { AccountOptions } from "@/components/shared/AccountOptions";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { aiProviders } from "@/models/ai-settings";
import { formatAmount } from "@/utils/format";
import type { StatementScan } from "../hooks/useStatementScan";

export function StatementUpload({ state }: { state: StatementScan }) {
  const { account, accounts, accountId, result, selectAccount, balanceRefreshError, previewUrl, file, picker, choose, credentials, scan, rows, reset } = state;
  return <section className="sheet scan-source">
        <h2>1. Bank screenshot</h2>
        <label>Destination account
          <select value={accountId} disabled={!!result} onChange={e => selectAccount(Number(e.target.value))}>
            <option value={0}>Choose an account</option>
            <AccountOptions accounts={accounts ?? []}/>
          </select>
        </label>
        {account && <p>{balanceRefreshError ? "Last loaded bank balance" : "Current bank balance"}: <strong>{formatAmount(account.balance)} {account.currency}</strong></p>}
        <label className="scan-picker">
          {previewUrl ? <Image src={previewUrl} alt="Selected bank screenshot" width={600} height={900} unoptimized /> : <Icon name="scan" width="40" height="40"/>}
          {file?.name ?? "Choose screenshot"}
          <input className="sr-only" aria-label="Choose screenshot" type="file" ref={picker} disabled={!!result}
            accept="image/jpeg,image/png,image/webp" onChange={e => {
              const image = e.target.files?.[0];
              if (image) choose(image);
            }}/>
        </label>
        {!result ? <>
          <small>PNG, JPEG or WebP · Up to 10 MB</small>
          {credentials ? <>
            <p>Using {aiProviders[credentials.provider].name} · {credentials.model} <Link href="/settings/ai-provider">Change settings</Link></p>
            <p>The backend sends the screenshot to your selected provider and saves a copy after a successful scan.</p>
          </> : <p>Configure your AI provider, model and API key in <Link href="/settings/ai-provider">AI provider settings</Link> before scanning.</p>}
          <button className="scan-primary" disabled={!file || !account || !credentials} onClick={() => void scan()}>Scan screenshot</button>
        </> : <>
          <p>Screenshot #{result.imageId} saved. Discarding the review keeps the saved screenshot.</p>
          {result.detectedBalance != null && <p>Detected balance {result.detectedBalance.toFixed(2)} {result.detectedCurrency}</p>}
          <button onClick={() => { if (!rows.length || confirm("Discard this review and all unsaved edits?")) reset(); }}>Discard review</button>
        </>}
      </section>;
}
