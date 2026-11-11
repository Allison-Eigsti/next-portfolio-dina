import { getCloudinaryBlurUrl } from "./cloudinary-url.js";

const FETCH_TIMEOUT_MS = 15_000;

/**
 * Fetch a tiny blurred Cloudinary version of an image and inline it as a
 * data URL for next/image's blur placeholder.
 *
 * Server-only: uses Buffer and is called from scripts/route handlers.
 */
export async function createBlurDataURL(publicId, options = {}) {
  const url = getCloudinaryBlurUrl(publicId, options);

  const response = await fetch(url, {
    headers: { Accept: "image/jpeg,image/*" },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`Cloudinary blur request failed with HTTP ${response.status}`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  const mimeType = contentType.split(";")[0].trim();

  if (!mimeType.startsWith("image/")) {
    throw new Error(
      `Cloudinary blur request returned ${mimeType || "an unknown content type"}`,
    );
  }

  const buffer = Buffer.from(await response.arrayBuffer());

  if (buffer.length === 0) {
    throw new Error("Cloudinary blur request returned an empty body");
  }

  return `data:${mimeType};base64,${buffer.toString("base64")}`;
}
