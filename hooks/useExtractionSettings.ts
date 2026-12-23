/** Provides a hook to read the authenticated tab's AI extraction settings. */
"use client";

import { useSyncExternalStore } from "react";
import { extractionSettingsSnapshot, subscribeExtractionSettings, readExtractionSettings } from "@/services/session.service";

/** Always use the latest settings, including after navigating back from Profile. */
export function useExtractionSettings() {
  const snapshot = useSyncExternalStore(subscribeExtractionSettings, extractionSettingsSnapshot, () => null);
  return snapshot ? readExtractionSettings() : null;
}
