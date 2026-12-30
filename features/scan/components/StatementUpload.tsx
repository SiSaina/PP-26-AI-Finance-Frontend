/** Account selection, multi-image upload and extraction controls. */
"use client";

import { AccountOptions } from "@/components/shared/AccountOptions";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { aiProviders } from "@/models/ai-settings";
import { formatAmount } from "@/utils/format";
import { MAX_BATCH_IMAGES } from "@/utils/image-batch";
import type { StatementScan } from "../hooks/useStatementScan";

export function StatementUpload({ state }: { state: StatementScan }) {
  const { account, accounts, accountId, result, selectAccount, balanceRefreshError, uploads, picker, choose, removeImage, credentials, scan, rows, reset } = state;
  return <section className="sheet scan-source">
    <h2>1. Bank screenshots</h2>
    <label>Destination account
      <select value={accountId} disabled={!!result} onChange={e => selectAccount(Number(e.target.value))}>
        <option value={0}>Choose an account</option>
        <AccountOptions accounts={accounts ?? []} groupBySection/>
      </select>
    </label>
    {account && <p>{balanceRefreshError ? "Last loaded bank balance" : "Current bank balance"}: <strong>{formatAmount(account.balance)} {account.currency}</strong></p>}
    {!result && <label className="scan-picker">
      <Icon name="scan" width="40" height="40"/>
      {uploads.length ? "Add more screenshots" : "Choose screenshots"}
      <input className="sr-only" aria-label="Choose screenshots" type="file" multiple ref={picker} disabled={uploads.length >= MAX_BATCH_IMAGES}
        accept="image/jpeg,image/png,image/webp" onChange={e => choose(Array.from(e.target.files ?? []))}/>
    </label>}
    {uploads.length > 0 && <>
      <small>{uploads.length} of {MAX_BATCH_IMAGES} screenshots selected</small>
      <div className="scan-previews">{uploads.map((upload, index) => {
        const source = result?.images.find(image => image.imageNumber === index + 1);
        return <figure className="scan-preview" key={upload.previewUrl}>
          <Image src={upload.previewUrl} alt={"Screenshot " + (index + 1)} width={240} height={180} unoptimized/>
          <figcaption><strong>Screenshot {index + 1}</strong><span>{upload.file.name}</span>
            {source?.detectedBalance != null && <small>Detected balance: {formatAmount(source.detectedBalance)} {source.detectedCurrency}</small>}
          </figcaption>
          {!result && <button type="button" onClick={() => removeImage(index)} aria-label={"Remove screenshot " + (index + 1)}>Remove</button>}
        </figure>;
      })}</div>
    </>}
    {!result ? <>
      <small>PNG, JPEG or WebP. Up to 20 screenshots, 10 MB each, 50 MB total.</small>
      {credentials ? <>
        <p>Using {aiProviders[credentials.provider].name} - {credentials.model} <Link href="/settings/ai-provider">Change settings</Link></p>
        <p>All screenshots must belong to the selected account. They are sent to your AI provider and saved after a successful scan.</p>
      </> : <p>Configure your AI provider, model and API key in <Link href="/settings/ai-provider">AI provider settings</Link> before scanning.</p>}
      <button type="button" className="scan-primary" disabled={!uploads.length || !account || !credentials} onClick={() => void scan()}>Scan {uploads.length || ""} screenshots</button>
    </> : <>
      <p>{result.images.length} screenshot(s) saved. Discarding the review keeps the saved screenshots.</p>
      <button type="button" onClick={() => { if (!rows.length || confirm("Discard this combined review and all unsaved edits?")) reset(); }}>Discard review</button>
    </>}
  </section>;
}
