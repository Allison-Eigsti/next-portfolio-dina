"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import FlickerLink from "@/components/public/FlickerLink";

const links = [
  { href: "/", label: "WORK" },
  { href: "/about", label: "ABOUT" },
  { href: "/contact", label: "CONTACT" },
];

function isActiveLink(href, pathname) {
  if (href === "/") {
    return pathname === "/" || pathname.startsWith("/work");
  }

  return pathname === href;
}

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 items-center justify-end px-6"
      >
        <ul className="hidden items-center gap-4 sm:flex">
          {links.map(({ href, label }) => (
            <li key={href}>
              <FlickerLink
                to={href}
                active={isActiveLink(href, pathname)}
              >
                {label}
              </FlickerLink>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={() => setOpen((previous) => !previous)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label="Toggle menu"
          className="rounded-md p-2 text-gray-600 transition hover:bg-gray-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 sm:hidden"
        >
          <svg
            className="h-5 w-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            aria-hidden="true"
          >
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </nav>

      {open && (
        <ul
          id="mobile-menu"
          className="border-t border-gray-100 px-4 py-3 sm:hidden"
        >
          {links.map(({ href, label }) => (
            <li key={href}>
              <FlickerLink
                to={href}
                active={isActiveLink(href, pathname)}
                className="block"
                onClick={() => setOpen(false)}
              >
                {label}
              </FlickerLink>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
