/** Ai API operations. */
import { request } from "./api-client.ts";
import type { ExtractionCredentials, ImageExtractionResponse } from "@/models/api";
import { normalizeExtractionCredentials } from "./session.service.ts";

export const aiService = {
  async extract(id: number, image: File, credentials: ExtractionCredentials) {
    const { provider, model, apiKey } = normalizeExtractionCredentials(credentials);
    const form = new FormData();
    form.set("Provider", provider);
    form.set("Model", model);
    form.set("ApiKey", apiKey);
    form.set("BankAccountId", String(id));
    form.set("Image", image);
    return request<ImageExtractionResponse>("/api/ai/extract", "POST", form);
  },
};
