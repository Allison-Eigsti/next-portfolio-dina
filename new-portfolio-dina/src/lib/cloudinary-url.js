const PUBLIC_CLOUD_NAME = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

function getCloudName(cloudName) {
  const name = cloudName || PUBLIC_CLOUD_NAME;

  if (!name) {
    throw new Error(
      "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME is not set. Add it to .env.local.",
    );
  }

  return name;
}

function encodePublicId(publicId) {
  return publicId
    .replace(/^\/+/, "")
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

function normalizeQuality(quality) {
  if (quality == null) return "auto";
  return String(quality);
}

export function getCloudinaryVersion(url) {
  if (typeof url !== "string") return undefined;

  const match = url.match(/\/v(\d+)\//);
  return match ? match[1] : undefined;
}

/**
 * Build a Cloudinary delivery URL for an image public id.
 *
 * Keep this module free of the Cloudinary Node SDK so it can be imported by
 * client components.
 */
export function buildCloudinaryUrl(publicId, options = {}) {
  const {
    width,
    height,
    crop = "limit",
    gravity,
    quality = "auto",
    format = "auto",
    effect,
    cloudName,
    version,
  } = options;

  if (!publicId) {
    throw new Error("A Cloudinary publicId is required.");
  }

  const transformations = [`f_${format}`, `c_${crop}`];

  if (width) transformations.push(`w_${Math.round(width)}`);
  if (height) transformations.push(`h_${Math.round(height)}`);
  if (gravity) transformations.push(`g_${gravity}`);
  if (effect) transformations.push(`e_${effect}`);
  transformations.push(`q_${normalizeQuality(quality)}`);

  const normalizedPublicId = publicId.replace(/^\/+/, "");
  const versionSegment =
    version && !normalizedPublicId.startsWith(`v${version}/`)
      ? `v${version}/`
      : "";
  const encodedPublicId = encodePublicId(publicId);

  return `https://res.cloudinary.com/${getCloudName(cloudName)}/image/upload/${transformations.join(",")}/${versionSegment}${encodedPublicId}`;
}

export function getCloudinaryThumbnail(publicId, size = 200, options = {}) {
  return buildCloudinaryUrl(publicId, {
    width: size,
    height: size,
    crop: "fill",
    ...options,
  });
}

export function getCloudinaryOgImage(
  publicId,
  { gravity = "auto", ...options } = {},
) {
  return buildCloudinaryUrl(publicId, {
    width: 1200,
    height: 630,
    crop: "fill",
    gravity,
    format: "jpg",
    ...options,
  });
}

export function getCloudinaryBlurUrl(publicId, options = {}) {
  return buildCloudinaryUrl(publicId, {
    width: 32,
    format: "jpg",
    quality: 30,
    effect: "blur:1000",
    ...options,
  });
}
