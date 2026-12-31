/** Previews the actual generated PDF and downloads it only on explicit user action. */
"use client";

import { useEffect, useRef, useState } from "react";
import { Popup } from "./Popup";

export type PdfPreviewRequest = {
  filename: string;
  load: () => Promise<Blob>;
};

export function PdfPreviewPopup({ request, onClose }: { request: PdfPreviewRequest; onClose: () => void }) {
  const [result, setResult] = useState<{url: string; error: string} | null>(null);
  const pending = useRef<Promise<Blob> | null>(null);

  useEffect(() => {
    let active = true;
    let objectUrl: string | undefined;
    // Keep one generation request even when React replays the effect in development.
    pending.current ??= Promise.resolve().then(request.load);
    pending.current.then(pdf => {
      if (!active) return;
      objectUrl = URL.createObjectURL(pdf);
      setResult({url: objectUrl, error: ""});
    }).catch(error => {
      if (active) setResult({url: "", error: error instanceof Error ? error.message : "Unable to generate the PDF. Please try again."});
    });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [request]);

  return <Popup title="PDF preview" className="pdf-preview-popup" onClose={onClose}>
    <p className="pdf-preview-filename">{request.filename}</p>
    {!result && <div className="pdf-preview-placeholder" role="status">Generating PDF preview…</div>}
    {result?.error && <p role="alert" className="records-error">{result.error}</p>}
    {result?.url && <iframe className="pdf-preview-frame" src={result.url} title="Generated PDF report preview"/>}
    <div className="popup-actions pdf-preview-actions">
      <button type="button" className="record-secondary" onClick={onClose}>Close</button>
      {result?.url && <>
        <a className="record-secondary" href={result.url} target="_blank" rel="noopener noreferrer">Open in new tab</a>
        <a className="record-primary" href={result.url} download={request.filename}>Download PDF</a>
      </>}
    </div>
  </Popup>;
}
