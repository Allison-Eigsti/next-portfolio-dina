"use client";

import { useHydrated } from "@/lib/use-hydrated";

export default function EmailLink({ user, domain, className = "" }) {
  const hydrated = useHydrated();
  const email = hydrated && user && domain ? `${user}@${domain}` : null;

  if (!email) {
    return (
      <span className="text-base font-light text-gray-400">
        Email available when JavaScript is enabled
      </span>
    );
  }

  return (
    <a href={`mailto:${email}`} className={className}>
      {email}
    </a>
  );
}
