/** Displays non-blocking process, success and error notifications with automatic dismissal. */
"use client";

import { useEffect, useRef } from "react";

import { DISPLAY_MS, type ProcessStatus } from "@/models/process";
import { Icon } from "./Icon";

function ProcessToast({ status }: { status: ProcessStatus }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    // A manual popover floats above an open form dialog without adding
    // a modal backdrop, taking focus, or blocking clicks.
    if (!element || typeof element.showPopover !== "function") return;
    element.showPopover();
    return () => {
      if (element.matches(":popover-open")) element.hidePopover();
    };
  }, []);

  const pending = status.state === "processing";
  const title = pending ? "In progress" : status.state === "success" ? "Success" : "Request failed";
  return <div ref={ref} popover="manual" className={"process-toast " + status.state} style={{ "--toast-duration": DISPLAY_MS + "ms" } as React.CSSProperties}>
    <div className="process-toast-content" role={status.state === "error" ? "alert" : "status"} aria-atomic="true">
      <span aria-hidden="true" className="process-symbol">{pending ? <span className="process-spinner"/> : status.state === "success" ? <Icon name="check" width={19} height={19}/> : "!"}</span>
      <div className="process-toast-copy">
        <strong>{title}</strong>
        <p>{status.message}</p>
      </div>
    </div>
  </div>;
}

export function ProcessPopup({ status }: { status: ProcessStatus | null }) {
  return status ? <ProcessToast key={status.id + "-" + status.state} status={status}/> : null;
}

