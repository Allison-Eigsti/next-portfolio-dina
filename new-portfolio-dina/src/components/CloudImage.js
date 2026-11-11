"use client";

import Image from "next/image";
import { useCallback } from "react";
import {
  buildCloudinaryUrl,
  getCloudinaryVersion,
} from "@/lib/cloudinary-url";

export default function CloudImage({
  image,
  alt,
  sizes,
  className,
  aspect,
  crop,
  gravity,
  qualityMode = "auto",
  preload = false,
  loading,
  fetchPriority,
  width,
  height,
  ...props
}) {
  const publicId = image?.publicId;
  const src = publicId || image?.url;
  const version = getCloudinaryVersion(image?.url);
  const finalWidth = width ?? image?.width;
  const finalHeight = height ?? image?.height;
  const finalAlt = alt ?? image?.alt ?? "";
  const finalCrop = crop ?? (aspect ? "fill" : "limit");
  // Keep the intrinsic ratio in sync with the crop. Without this, a square
  // Cloudinary crop would still reserve the source image's aspect ratio.
  const imageHeight = aspect ? Math.round(finalWidth / aspect) : finalHeight;
  const blurDataURL =
    typeof image?.blurDataURL === "string" &&
    image.blurDataURL.startsWith("data:image/")
      ? image.blurDataURL
      : undefined;

  const loader = useCallback(
    ({ src: loaderSrc, width: loaderWidth }) => {
      if (!publicId) return loaderSrc;

      return buildCloudinaryUrl(publicId, {
        width: loaderWidth,
        height: aspect ? Math.round(loaderWidth / aspect) : undefined,
        crop: finalCrop,
        gravity,
        quality: qualityMode === "good" ? "auto:good" : "auto",
        version,
      });
    },
    [publicId, version, aspect, finalCrop, gravity, qualityMode],
  );

  if (!src || !finalWidth || (!aspect && !finalHeight)) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("CloudImage is missing an image source or dimensions.", {
        publicId,
        url: image?.url,
        width: finalWidth,
        height: finalHeight,
      });
    }

    return null;
  }

  return (
    <Image
      {...props}
      loader={loader}
      src={src}
      alt={finalAlt}
      width={finalWidth}
      height={imageHeight}
      sizes={sizes}
      className={className}
      placeholder={blurDataURL ? "blur" : "empty"}
      blurDataURL={blurDataURL}
      preload={preload}
      loading={loading}
      fetchPriority={fetchPriority}
      unoptimized={!publicId}
    />
  );
}
