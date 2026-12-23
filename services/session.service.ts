/** Manages tab authentication and AI credential storage. */
import type { ExtractionCredentials } from "@/models/api";

export const sessionKey = "ledger.access";
export const extractionKey = "ledger.ai.credentials";
const extractionChanged = "ledger-ai-settings-change";

export function normalizeExtractionCredentials(credentials: ExtractionCredentials): ExtractionCredentials {
  const { provider } = credentials;
  const model = credentials.model.trim();
  const apiKey = credentials.apiKey.trim();
  if (!["gemini", "openai", "anthropic"].includes(provider))
    throw new Error("Choose a supported AI provider.");
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{0,127}$/.test(model))
    throw new Error("Enter the vision model ID without a URL or provider prefix. Use letters, numbers, dots, underscores or hyphens.");
  if (!/^[!-~]{1,4096}$/.test(apiKey))
    throw new Error("Enter a valid API key without spaces or line breaks.");
  return { provider, model, apiKey };
}

// Credentials persist only within this authenticated browser tab, not localStorage.
export function readExtractionSettings(): ExtractionCredentials | null {
  try {
    if (!hasSession()) return null;
    const saved = sessionStorage.getItem(extractionKey);
    return saved ? normalizeExtractionCredentials(JSON.parse(saved)) : null;
  } catch {
    return null;
  }
}

export function extractionSettingsSnapshot() {
  try {
    return hasSession() ? sessionStorage.getItem(extractionKey) : null;
  } catch {
    return null;
  }
}

export function subscribeExtractionSettings(listener: () => void) {
  window.addEventListener(extractionChanged, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(extractionChanged, listener);
    window.removeEventListener("storage", listener);
  };
}

export function saveExtractionSettings(credentials: ExtractionCredentials) {
  if (!hasSession()) throw new Error("Sign in before saving AI settings.");
  const normalized = normalizeExtractionCredentials(credentials);
  sessionStorage.setItem(extractionKey, JSON.stringify(normalized));
  if (typeof window !== "undefined") window.dispatchEvent(new Event(extractionChanged));
  return normalized;
}

export function signOut() {
  sessionStorage.removeItem(extractionKey);
  sessionStorage.removeItem(sessionKey);
  window.dispatchEvent(new Event(extractionChanged));
  window.location.replace("/login");
}

export function hasSession() {
  return Boolean(sessionStorage.getItem(sessionKey));
}

