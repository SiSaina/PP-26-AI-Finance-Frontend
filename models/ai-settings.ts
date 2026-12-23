/** Defines the supported AI providers, models and extraction settings. */
import type { ExtractionCredentials } from "./api";

// Examples only. Users can supply any compatible vision model ID supported by their provider.
export const aiProviders = {
  gemini: { name: "Google Gemini", models: ["gemini-3-flash-preview", "gemini-3.1-pro-preview"] },
  openai: { name: "OpenAI", models: ["gpt-5-mini"] },
  anthropic: { name: "Anthropic", models: ["claude-sonnet-4-6"] },
} satisfies Record<ExtractionCredentials["provider"], { name: string; models: string[] }>;
