import Link from "next/link";

// Kept as a constant so the statically rendered footer does not use the
// unstable current-time API during prerendering. Update it with the site year.
const SITE_YEAR = 2026;

export default function Footer({ settings }) {
  const year = SITE_YEAR;
  const siteTitle = settings?.siteTitle || "Dina Abouelella";
  const linkedin = settings?.socialLinks?.linkedin;
  const behance = settings?.socialLinks?.behance;

  return (
    <footer className="mt-auto border-t border-gray-200">
      <div className="mx-auto flex w-full flex-col gap-4 px-6 py-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-400 sm:flex-row sm:items-center sm:justify-between xl:max-w-7xl 2xl:max-w-[96rem]">
        <Link
          href="/"
          className="transition-colors hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          {siteTitle}
        </Link>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {behance && (
            <a
              href={behance}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              Behance
            </a>
          )}

          {linkedin && (
            <a
              href={linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-gray-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
            >
              LinkedIn
            </a>
          )}

          <p>© {year}</p>
        </div>
      </div>
    </footer>
  );
}
