"use client";

import Link from "next/link";
import { useState } from "react";

const sequentialDelays = (length, step = 60) =>
  Array.from({ length }, (_, index) => index * step);

const randomDelays = (length, step = 60) =>
  [...Array(length).keys()]
    .sort(() => Math.random() - 0.5)
    .map((index) => index * step);

export default function FlickerLink({
  to,
  children,
  active = false,
  className = "",
  onClick,
}) {
  const text = String(children);
  // Sequential delays render identically on the server and client. Only
  // hover/focus randomizes them, so there is no hydration mismatch.
  const [delays, setDelays] = useState(() => sequentialDelays(text.length));

  return (
    <Link
      href={to}
      aria-label={text}
      aria-current={active ? "page" : undefined}
      onClick={onClick}
      onMouseEnter={() => setDelays(randomDelays(text.length))}
      onFocus={() => setDelays(randomDelays(text.length))}
      className={`group px-3 py-2 text-sm font-black tracking-wide transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 ${
        active ? "text-gray-900" : "text-gray-500 hover:text-gray-900"
      } ${className}`}
    >
      {text.split("").map((character, index) => (
        <span
          key={`${character}-${index}`}
          aria-hidden="true"
          className="inline-block whitespace-pre group-hover:animate-flicker group-focus-visible:animate-flicker motion-reduce:animate-none"
          style={{ animationDelay: `${delays[index]}ms` }}
        >
          {character}
        </span>
      ))}
    </Link>
  );
}
