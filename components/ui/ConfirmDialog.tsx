/** Consistent confirm/cancel dialog for destructive operations. */
"use client";

import type { ReactNode } from "react";
import { Popup } from "./Popup";

export function ConfirmDialog({ title, busy, onClose, onConfirm, children }: {
  title: string; busy: boolean; onClose: () => void; onConfirm: () => void; children: ReactNode;
}) {
  return <Popup title={title} locked={busy} onClose={onClose}>
    {children}
    <div className="popup-actions">
      <button type="button" className="record-secondary" disabled={busy} onClick={onClose}>Cancel</button>
      <button type="button" className="record-primary" disabled={busy} onClick={onConfirm}>Delete</button>
    </div>
  </Popup>;
}
