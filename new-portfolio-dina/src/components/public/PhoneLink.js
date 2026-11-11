"use client";

import { useHydrated } from "@/lib/use-hydrated";

export default function PhoneLink({ prefix, rest, className = "" }) {
  const hydrated = useHydrated();
  const phone = hydrated
    ? `${prefix ?? ""}${rest ?? ""}`.replace(/\s+/g, " ").trim()
    : "";

  if (!phone) {
    return (
      <>
        <span className={className} aria-hidden="true">
          &nbsp;
        </span>
        <noscript>Phone available when JavaScript is enabled</noscript>
      </>
    );
}

  const href = `tel:${phone.replace(/[^\d+]/g, "")}`;

  return (
    <a href={href} className={className}>
      {phone}
    </a>
  );
}
