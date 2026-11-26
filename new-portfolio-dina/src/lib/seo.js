import "server-only";
import {
  getCloudinaryOgImage,
  getCloudinaryVersion,
} from "@/lib/cloudinary-url";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export function getSiteUrl() {
  return SITE_URL.replace(/\/+$/, "");
}

export function absoluteUrl(path = "/") {
  return new URL(path, SITE_URL).toString();
}

export function truncateDescription(value, max = 155) {
  const text = String(value ?? "")
    .replace(/\s+/g, " ")
    .trim();

  if (!text || text.length <= max) return text;

  const cut = text.lastIndexOf(" ", max - 1);
  const end = cut > 0 ? cut : max - 1;
  return `${text.slice(0, end).trimEnd()}…`;
}

export function getDefaultDescription(settings) {
  return truncateDescription(settings?.about?.bio);
}

function buildOgImage(images, options = {}) {
  const image = images.find((candidate) => candidate?.publicId);

  if (!image) return null;

  return {
    url: getCloudinaryOgImage(image.publicId, {
      version: getCloudinaryVersion(image.url),
      ...options,
    }),
    width: 1200,
    height: 630,
    alt: image.alt || "",
  };
}

export function getOgImage(...images) {
  return buildOgImage(images);
}

export function getPortraitOgImage(image) {
  return buildOgImage([image], { gravity: "face" });
}

export function buildPageMetadata({
  title,
  description,
  path,
  siteTitle,
  image = null,
  absoluteTitle = false,
  type = "website",
}) {
  const url = absoluteUrl(path);
  const safeDescription = truncateDescription(description);

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description: safeDescription,
    alternates: { canonical: url },
    openGraph: {
      type,
      title,
      description: safeDescription,
      url,
      siteName: siteTitle,
      locale: "en_US",
      ...(image ? { images: [image] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: safeDescription,
      ...(image ? { images: [image] } : {}),
    },
  };
}

export function getCategorySeo(category, settings) {
  const siteTitle = settings?.siteTitle || "Portfolio";

  return {
    siteTitle,
    title: category?.seoTitle || category?.name || siteTitle,
    description: truncateDescription(
      category?.seoDescription ||
        category?.description ||
        getDefaultDescription(settings) ||
        `Work by ${siteTitle}`,
    ),
    image: getOgImage(category?.thumbnail, settings?.about?.portrait),
  };
}

export function getProjectSeo(project, category, settings) {
  const siteTitle = settings?.siteTitle || "Portfolio";

  return {
    siteTitle,
    title: project?.seoTitle || project?.title || siteTitle,
    description: truncateDescription(
      project?.seoDescription ||
        project?.projectBriefing ||
        getDefaultDescription(settings) ||
        `Work by ${siteTitle}`,
    ),
    image: getOgImage(
      project?.thumbnail,
      category?.thumbnail,
      settings?.about?.portrait,
    ),
  };
}

// JSON-LD is embedded in a script tag, so a literal "<" in any field could
// close the script early. Escaping it keeps user-entered content inert.
export function serializeJsonLd(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
