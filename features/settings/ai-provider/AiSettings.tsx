/** Manages the AI extraction provider, model and API key, with locked and editable settings. */
"use client";

import { useState, type FormEvent } from "react";
import { readExtractionSettings, saveExtractionSettings } from "@/context/AppContext";
import { Icon } from "@/components/ui/Icon";
import { aiProviders } from "@/models/ai-settings";
import type { ExtractionCredentials } from "@/models/api";

export function AiSettings() {
  const [saved, setSaved] = useState(readExtractionSettings);
  const [editing, setEditing] = useState(!saved);
  const [provider, setProvider] = useState<ExtractionCredentials["provider"]>(saved?.provider ?? "gemini");
  const [model, setModel] = useState(saved?.model ?? "");
  const [custom, setCustom] = useState(!!saved && !aiProviders[saved.provider].models.includes(saved.model));
  const [error, setError] = useState("");
  const keepKey = saved?.provider === provider;

  function startEdit() {
    const next = saved?.provider ?? "gemini";
    setProvider(next);
    setModel(saved?.model ?? "");
    setCustom(!!saved && !aiProviders[next].models.includes(saved.model));
    setError("");
    setEditing(true);
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const key = String(form.get("apiKey") ?? "").trim();
    try {
      setSaved(saveExtractionSettings({ provider, model, apiKey: key || (keepKey ? saved.apiKey : "") }));
      setEditing(false);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save AI settings.");
    }
  }

  return <section className="sheet ai-settings">
    <span className="ai-provider-icon"><Icon name="settings" width={28} height={28}/></span>
    <div className="sheet-title">
      <h2>AI extraction settings</h2>
      {!editing && <button className="record-secondary" onClick={startEdit}>Edit</button>}
    </div>
    <p className="ai-settings-note">Used automatically for screenshot extraction. Credentials are kept in this browser tab until you sign out or close it. The key is accessible to scripts running in this app.</p>
    {editing ? <form autoComplete="off" onSubmit={save} className="ai-provider-fields">
      <label>Provider
        <select value={provider} onChange={e => {
          setProvider(e.target.value as ExtractionCredentials["provider"]);
          setModel("");
          setCustom(false);
          setError("");
        }}>
          {Object.entries(aiProviders).map(([id, item]) => <option key={id} value={id}>{item.name}</option>)}
        </select>
      </label>
      <label>Vision model
        <select required value={custom ? "__custom" : model} onChange={e => {
          setCustom(e.target.value === "__custom");
          setModel(e.target.value === "__custom" ? "" : e.target.value);
        }}>
          <option value="">Choose a model</option>
          {aiProviders[provider].models.map(id => <option key={id} value={id}>{id}</option>)}
          <option value="__custom">Custom model ID</option>
        </select>
      </label>
      {custom && <label>Custom model ID<input required maxLength={128} value={model} onChange={e => setModel(e.target.value)} autoCapitalize="none" spellCheck={false}/></label>}
      <label>API key
        <input key={provider} name="apiKey" type="password" required={!keepKey} maxLength={4096} autoComplete="off" spellCheck={false}
          placeholder={keepKey ? "Leave blank to keep saved key" : "Paste your API key"}/>
      </label>
      <div className="ai-provider-actions">
        <button type="submit" className="record-primary">Save settings</button>
        {saved && <button type="button" className="record-secondary" onClick={() => { setEditing(false); setError(""); }}>Cancel</button>}
      </div>
      {error && <p role="alert" className="records-error">{error}</p>}
    </form> : <div className="ai-settings-values"><dl className="ai-settings-values">
      <div><dt>Provider</dt><dd>{saved && aiProviders[saved.provider].name}</dd></div>
      <div><dt>Vision model</dt><dd>{saved?.model}</dd></div>
      <div><dt>API key</dt><dd aria-label="API key saved and hidden">••••••••••••</dd></div>
    </dl><p role="status"><Icon name="lock" width={16}/>Saved and locked</p></div>}
  </section>;
}
