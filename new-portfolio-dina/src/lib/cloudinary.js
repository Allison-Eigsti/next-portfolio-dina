import "server-only";
import cloudinaryPkg from "cloudinary";

const cloudinary = cloudinaryPkg.v2;

let configured = false;

/**
 * Parse CLOUDINARY_URL (cloudinary://<api_key>:<api_secret>@<cloud_name>).
 * The API secret stays on the server. Only the cloud name is public.
 */
export function getCloudinaryConfig() {
  const rawUrl = process.env.CLOUDINARY_URL;

  if (!rawUrl) {
    throw new Error("CLOUDINARY_URL is not set. Add it to .env.local.");
  }

  const url = new URL(rawUrl);
  const cloudName = url.hostname;
  const apiKey = decodeURIComponent(url.username);
  const apiSecret = decodeURIComponent(url.password);

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "CLOUDINARY_URL is invalid. Expected cloudinary://<api_key>:<api_secret>@<cloud_name>.",
    );
  }

  const publicCloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  if (publicCloudName && publicCloudName !== cloudName) {
    throw new Error(
      `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME (${publicCloudName}) does not match the cloud name in CLOUDINARY_URL (${cloudName}).`,
    );
  }

  return { cloudName, apiKey, apiSecret };
}

function getCloudinaryClient() {
  if (!configured) {
    const config = getCloudinaryConfig();

    cloudinary.config({
      cloud_name: config.cloudName,
      api_key: config.apiKey,
      api_secret: config.apiSecret,
      secure: true,
    });

    configured = true;
  }

  return cloudinary;
}

export async function deleteCloudinaryImage(
  publicId,
  { invalidate = true } = {},
) {
  if (!publicId) {
    return { result: "not found" };
  }

  const client = getCloudinaryClient();
  return client.uploader.destroy(publicId, { invalidate });
}

/**
 * Used by the admin-only signature route in the direct-upload layer.
 * The browser sends the image bytes straight to Cloudinary.
 */
export function createUploadSignature({
  folder,
  publicId,
  timestamp = Math.round(Date.now() / 1000),
} = {}) {
  const client = getCloudinaryClient();
  const config = client.config();

  const params = { timestamp };

  if (folder) params.folder = folder;
  if (publicId) params.public_id = publicId;

  const signature = client.utils.api_sign_request(params, config.api_secret);

  return {
    signature,
    timestamp,
    apiKey: config.api_key,
    cloudName: config.cloud_name,
    folder: folder ?? null,
    publicId: publicId ?? null,
  };
}
