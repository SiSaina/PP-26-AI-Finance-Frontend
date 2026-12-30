/** Validates screenshot batches against the backend upload contract. */
export const MAX_BATCH_IMAGES = 20;
export const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
export const MAX_BATCH_BYTES = 50 * 1024 * 1024;

export function validateImageBatch(images: readonly File[]) {
  if (images.length < 1 || images.length > MAX_BATCH_IMAGES) throw new Error("Select 1 to 20 screenshots.");
  for (const image of images) {
    if (!["image/jpeg", "image/png", "image/webp"].includes(image.type) || !image.size)
      throw new Error("Choose non-empty PNG, JPEG or WebP screenshots.");
    if (image.size > MAX_IMAGE_BYTES) throw new Error("Each screenshot must be 10 MB or smaller.");
  }
  if (images.reduce((total, image) => total + image.size, 0) > MAX_BATCH_BYTES)
    throw new Error("The combined screenshots must be 50 MB or smaller.");
}
