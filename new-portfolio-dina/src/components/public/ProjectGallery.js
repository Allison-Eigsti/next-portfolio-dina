"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import CloudImage from "@/components/CloudImage";

function CloseIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6L6 18" />
    </svg>
  );
}

function ChevronIcon({ direction }) {
  return (
    <svg
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {direction === "previous" ? (
        <path d="M15 6l-6 6 6 6" />
      ) : (
        <path d="M9 6l6 6-6 6" />
      )}
    </svg>
  );
}

export default function ProjectGallery({ images = [], projectTitle = "" }) {
  const [openIndex, setOpenIndex] = useState(null);
  const closeButtonRef = useRef(null);
  const lastTriggerRef = useRef(null);
  const count = images.length;
  const isOpen = openIndex !== null;
  const currentImage = isOpen ? images[openIndex] : null;

  const close = useCallback(() => {
    setOpenIndex(null);
    lastTriggerRef.current?.focus();
  }, []);

  const showPrevious = useCallback(() => {
    setOpenIndex((index) => {
      if (index === null || count === 0) return null;
      return (index - 1 + count) % count;
    });
  }, [count]);

  const showNext = useCallback(() => {
    setOpenIndex((index) => {
      if (index === null || count === 0) return null;
      return (index + 1) % count;
    });
  }, [count]);

  const openAt = useCallback((event, index) => {
    lastTriggerRef.current = event.currentTarget;
    setOpenIndex(index);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape") close();
      if (event.key === "ArrowLeft") showPrevious();
      if (event.key === "ArrowRight") showNext();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen, close, showPrevious, showNext]);

  useEffect(() => {
    if (isOpen) closeButtonRef.current?.focus();
  }, [isOpen, openIndex]);

  if (count === 0) return null;

  return (
    <>
      <div className="mt-20 flex flex-col items-center">
        {images.map((image, index) => (
          <button
            key={image._id || image.url || index}
            type="button"
            onClick={(event) => openAt(event, index)}
            aria-label={`Open image ${index + 1} of ${count}${
              projectTitle ? ` for ${projectTitle}` : ""
            }`}
            className="group mb-4 block w-full max-w-4xl cursor-zoom-in focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
          >
            <CloudImage
              image={image}
              alt={image.alt || `${projectTitle} image ${index + 1}`}
              sizes="(min-width: 960px) 896px, calc(100vw - 4rem)"
              qualityMode="good"
              loading="lazy"
              className="h-auto w-full transition-opacity duration-300 group-hover:opacity-90"
            />
          </button>
        ))}
      </div>

      {isOpen && currentImage && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${projectTitle || "Project"} image viewer`}
          className="fixed inset-0 z-50 flex items-center justify-center bg-gray-950/95 p-4 sm:p-8"
          onClick={close}
        >
          <button
            ref={closeButtonRef}
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              close();
            }}
            aria-label="Close image viewer"
            className="absolute right-4 top-4 z-10 rounded-full p-3 text-gray-50 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-50 sm:right-6 sm:top-6"
          >
            <CloseIcon />
          </button>

          {count > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showPrevious();
              }}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 z-10 -translate-y-1/2 rounded-full p-3 text-gray-50 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-50 sm:left-6"
            >
              <ChevronIcon direction="previous" />
            </button>
          )}

          <div
            className="flex max-h-[90svh] max-w-[92vw] items-center justify-center"
            onClick={(event) => event.stopPropagation()}
          >
            <CloudImage
              image={currentImage}
              alt={currentImage.alt || `${projectTitle} image ${openIndex + 1}`}
              sizes="100vw"
              qualityMode="good"
              className="h-auto max-h-[90svh] w-auto max-w-[92vw] object-contain"
            />
          </div>

          {count > 1 && (
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                showNext();
              }}
              aria-label="Next image"
              className="absolute right-3 top-1/2 z-10 -translate-y-1/2 rounded-full p-3 text-gray-50 transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-50 sm:right-6"
            >
              <ChevronIcon direction="next" />
            </button>
          )}

          <p
            aria-live="polite"
            className="absolute bottom-4 left-1/2 -translate-x-1/2 text-xs font-semibold uppercase tracking-[0.2em] text-gray-300 sm:bottom-6"
          >
            {openIndex + 1} / {count}
          </p>
        </div>
      )}
    </>
  );
}
