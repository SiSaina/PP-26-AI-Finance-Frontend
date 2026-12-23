/** Stores browser-local appearance settings and provides profile helper functions. */
"use client";

import { useSyncExternalStore } from "react";
import type { ProfileSettings } from "@/models/profile";

const storageKey = "ledger-profile";
const changeEvent = "ledger-profile-change";
const defaults: ProfileSettings = { appearance: "dark" };

function getSnapshot() {
  try {
    return localStorage.getItem(storageKey);
  } catch {
    return null;
  }
}

function getServerSnapshot() {
  return null;
}

function subscribe(onChange: () => void) {
  window.addEventListener(changeEvent, onChange);
  window.addEventListener("storage", onChange);
  return () => {
    window.removeEventListener(changeEvent, onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readSettings(snapshot: string | null): ProfileSettings {
  if (!snapshot) return defaults;

  try {
    const data = JSON.parse(snapshot) as Partial<ProfileSettings> | null;
    const appearance = data?.appearance;
    return {
      appearance: appearance === "system" || appearance === "dark" || appearance === "light" ? appearance : defaults.appearance,
    };
  } catch {
    return defaults;
  }
}

export function useProfileSettings() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return readSettings(snapshot);
}

export function saveProfileSettings(updates: Partial<ProfileSettings>) {
  const settings = { ...readSettings(getSnapshot()), ...updates };
  localStorage.setItem(storageKey, JSON.stringify(settings));
  window.dispatchEvent(new Event(changeEvent));
}

export function initials(name: string) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => Array.from(part)[0]).join("").toUpperCase();
}
