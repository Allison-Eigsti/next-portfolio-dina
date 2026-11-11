import {
  buildCloudinaryUrl,
  getCloudinaryBlurUrl,
  getCloudinaryOgImage,
  getCloudinaryThumbnail,
  getCloudinaryVersion,
} from "../src/lib/cloudinary-url.js";
import { createBlurDataURL } from "../src/lib/cloudinary-blur.js";
import {
  createUploadSignature,
  getCloudinaryConfig,
} from "../src/lib/cloudinary.js";

const checks = [];

function check(name, ok, detail = "") {
  checks.push({ name, ok, detail });
}

async function fetchImage(url, label) {
  const response = await fetch(url, {
    headers: { Accept: "image/*" },
    signal: AbortSignal.timeout(15_000),
  });

  const contentType = response.headers.get("content-type") ?? "";
  const body = Buffer.from(await response.arrayBuffer());

  check(`${label} responds 200`, response.ok, `HTTP ${response.status}`);
  check(
    `${label} returns an image`,
    contentType.startsWith("image/"),
    contentType || "missing content-type",
  );
  check(`${label} has a body`, body.length > 0, `${body.length} bytes`);
}

async function main() {
  let config;

  try {
    config = getCloudinaryConfig();
    check("CLOUDINARY_URL parses", true, config.cloudName);
  } catch (error) {
    check("CLOUDINARY_URL parses", false, error.message);
  }

  const publicCloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;

  check(
    "NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME is set",
    Boolean(publicCloudName),
    publicCloudName ?? "missing",
  );

  if (config && publicCloudName) {
    check(
      "public cloud name matches CLOUDINARY_URL",
      config.cloudName === publicCloudName,
      `${publicCloudName} vs ${config.cloudName}`,
    );
  }

  if (config) {
    try {
      const signature = createUploadSignature({
        folder: "portfolio/signature-check",
        publicId: "signature-check",
      });

      check(
        "upload signature is generated",
        typeof signature.signature === "string" &&
          signature.signature.length > 0,
        `${signature.signature.length} chars`,
      );
      check(
        "upload signature includes the cloud name and API key",
        signature.cloudName === config.cloudName &&
          signature.apiKey === config.apiKey,
      );
    } catch (error) {
      check("upload signature is generated", false, error.message);
    }
  }

  const sampleId = "test2";
  const storedUrl =
    "https://res.cloudinary.com/snb0nqnu/image/upload/v1791638896/test2.png";
  const version = getCloudinaryVersion(storedUrl);

  check(
    "version is parsed from a stored URL",
    version === "1791638896",
    version ?? "missing",
  );

  const versionedUrl = buildCloudinaryUrl(sampleId, {
    width: 200,
    version,
  });
  check(
    "versioned URL keeps the asset version",
    versionedUrl.includes("/v1791638896/test2"),
    versionedUrl,
  );

  const versionedPublicId = buildCloudinaryUrl("v1791638896/test2", {
    width: 200,
    version: "1791638896",
  });
  check(
    "version is not duplicated in the URL",
    !versionedPublicId.includes("/v1791638896/v1791638896/"),
    versionedPublicId,
  );

  const thumbnail = getCloudinaryThumbnail(sampleId, 200);
  check(
    "thumbnail URL uses square fill",
    thumbnail.includes("c_fill") &&
      thumbnail.includes("w_200") &&
      thumbnail.includes("h_200"),
    thumbnail,
  );

  const ogImage = getCloudinaryOgImage(sampleId);
  check(
    "OG URL is 1200x630 JPEG",
    ogImage.includes("w_1200") &&
      ogImage.includes("h_630") &&
      ogImage.includes("f_jpg"),
    ogImage,
  );

  const blurUrl = getCloudinaryBlurUrl(sampleId);
  check(
    "blur URL requests a tiny blurred JPEG",
    blurUrl.includes("w_32") &&
      blurUrl.includes("e_blur:1000") &&
      blurUrl.includes("f_jpg"),
    blurUrl,
  );

  try {
    await fetchImage(blurUrl, "blur transform");
  } catch (error) {
    check("blur transform fetch", false, error.message);
  }

  try {
    await fetchImage(ogImage, "OG transform");
  } catch (error) {
    check("OG transform fetch", false, error.message);
  }

  try {
    const dataUrl = await createBlurDataURL(sampleId);

    check(
      "blur data URL is generated",
      dataUrl.startsWith("data:image/") && dataUrl.includes(";base64,"),
      `${dataUrl.slice(0, 32)}... (${dataUrl.length} chars)`,
    );
  } catch (error) {
    check("blur data URL is generated", false, error.message);
  }

  for (const item of checks) {
    console.log(
      `${item.ok ? "PASS" : "FAIL"} ${item.name}${item.detail ? ` (${item.detail})` : ""}`,
    );
  }

  const failures = checks.filter((item) => !item.ok);

  if (failures.length > 0) {
    console.error(`${failures.length} Cloudinary check(s) failed.`);
    process.exitCode = 1;
  } else {
    console.log("All Cloudinary checks passed.");
  }
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
