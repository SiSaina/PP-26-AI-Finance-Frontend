/** Manages mutation feedback and the automatic dismissal timer. */
"use client";

import { useEffect, useRef, useState } from "react";
import { DISPLAY_MS, type ProcessStatus } from "@/models/process";

/** Run a mutation once. Keep processing visible until completion, then dismiss the result automatically. */
export function useProcess() {
  const [status, setStatus] = useState<ProcessStatus | null>(null);
  const running = useRef(false);
  const sequence = useRef(0);

  useEffect(() => {
    if (!status || status.state === "processing") return;
    const timeout = window.setTimeout(() => {
      setStatus(current => current === status ? null : current);
    }, DISPLAY_MS);
    return () => window.clearTimeout(timeout);
  }, [status]);

  async function run(message: string, action: () => Promise<string>) {
    if (running.current) return false;
    running.current = true;
    const id = ++sequence.current;
    setStatus({ id, state: "processing", message });
    try {
      setStatus({ id, state: "success", message: await action() });
      return true;
    } catch (error) {
      setStatus({ id, state: "error", message: error instanceof Error ? error.message : "Request failed. Please try again." });
      return false;
    } finally {
      running.current = false;
    }
  }
  return { status, busy: status?.state === "processing", run };
}
