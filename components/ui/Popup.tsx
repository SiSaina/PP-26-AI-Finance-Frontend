/** Provides the shared modal dialog and its accessibility behaviour. */
"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";

/** Shared accessible modal card. Native dialog handles focus and blocks background clicks. */
export function Popup({ title, children, onClose, locked = false }: {
  title: string;
  children: ReactNode;
  onClose: () => void;
  locked?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    dialog.showModal();
    return () => { if (dialog.open) dialog.close(); };
  }, []);

  return <dialog ref={ref} className="ledger-popup" aria-labelledby={titleId} onCancel={event => {
    event.preventDefault();
    if (!locked) onClose();
  }}>
    <header className="popup-heading">
      <h2 id={titleId}>{title}</h2>
      {!locked && <button type="button" className="popup-close" aria-label="Close popup" onClick={onClose}>×</button>}
    </header>
    {children}
  </dialog>;
}
