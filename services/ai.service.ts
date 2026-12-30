/** Ai API operations. */
import { request } from "./api-client.ts";
import type { ExtractionCredentials, ImageExtractionResponse, ImageBatchExtractionResponse } from "@/models/api";
import { validateImageBatch } from "../utils/image-batch.ts";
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
  /** Send all screenshots to the batch endpoint using repeated Images fields. */
  async extractBatch(id: number, images: File[], credentials: ExtractionCredentials) {
    validateImageBatch(images);
    const { provider, model, apiKey } = normalizeExtractionCredentials(credentials);
    const form = new FormData();
    form.set("Provider", provider);
    form.set("Model", model);
    form.set("ApiKey", apiKey);
    form.set("BankAccountId", String(id));
    images.forEach(image => form.append("Images", image));
    return request<ImageBatchExtractionResponse>("/api/ai/extract/batch", "POST", form);
  },
};
