/** Reads the saved appearance and toggles between light and dark mode. */
"use client";

import { useProfileSettings, saveProfileSettings } from "./useProfileSettings";

export function useTheme() {
  const { appearance } = useProfileSettings();
  function toggleTheme() {
    const dark = appearance === "dark" || (appearance === "system" && matchMedia("(prefers-color-scheme: dark)").matches);
    saveProfileSettings({appearance: dark ? "light" : "dark"});
  }
  return { appearance, toggleTheme };
}
