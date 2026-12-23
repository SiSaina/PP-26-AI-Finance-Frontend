/** Displays the signed-in user's profile and personal preferences. */
"use client";

import { useState } from "react";
import { Icon, type IconName } from "@/components/ui/Icon";
import type { Appearance } from "@/models/profile";
import { useUser } from "@/context/SessionContext";
import { initials, saveProfileSettings, useProfileSettings } from "@/context/AppContext";

const appearances = [
  { value: "light", label: "Light", icon: "sun" },
  { value: "dark", label: "Dark", icon: "moon" },
  { value: "system", label: "System", icon: "monitor" },
] satisfies { value: Appearance; label: string; icon: IconName }[];

export function Profile() {
  const { username, email } = useUser();
  const { appearance } = useProfileSettings();
  const [appearanceError, setAppearanceError] = useState("");

  function updateAppearance(value: Appearance) {
    try {
      saveProfileSettings({ appearance: value });
      setAppearanceError("");
    } catch {
      setAppearanceError("Your browser couldn’t save this preference.");
    }
  }

  return (
    <div className="profile-page">
      <div className="page-heading">
        <h1>Profile</h1>
        <p>Personal details and appearance</p>
      </div>
      <div className="profile-grid">
        <section className="surface profile-card">
          <h2>Signed-in account</h2>
          <div className="profile-identity">
            <span className="avatar profile-avatar">{initials(username)}</span>
            <div><strong>{username}</strong><p>{email}</p></div>
          </div>
        </section>
        <section className="surface profile-card appearance-card" aria-labelledby="appearance-title">
          <div className="card-heading"><h2 id="appearance-title">Appearance</h2></div>
          <fieldset className="appearance-options" aria-labelledby="appearance-title">
            {appearances.map(({ value, label, icon }) => (
              <label key={value} className="appearance-option">
                <input className="sr-only" type="radio" name="appearance" value={value} checked={appearance === value} onChange={() => updateAppearance(value)} />
                <Icon name={icon} width="18" height="18" />
                <span>{label}</span>
                {appearance === value && <Icon className="theme-check" name="check" width="17" height="17" />}
              </label>
            ))}
          </fieldset>
          {appearanceError && <p className="form-error" role="alert">{appearanceError}</p>}
        </section>
      </div>
    </div>
  );
}
