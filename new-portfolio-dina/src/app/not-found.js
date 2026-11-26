import Link from "next/link";
import PublicShell from "@/components/public/PublicShell";

export const metadata = {
  title: "Page not found",
  description: "The page you are looking for does not exist.",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <PublicShell>
      <section className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-8 py-24">
        <h1 className="text-5xl font-black tracking-tight sm:text-7xl">
          404: This page could not be found.
        </h1>
        <p className="mt-6 text-lg font-light text-gray-600">
          Sorry, the page you are looking for does not exist.
        </p>
        <Link
          href="/"
          className="mt-10 w-fit text-sm font-black uppercase tracking-wide text-gray-900 underline-offset-8 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
        >
          Back to work
        </Link>
      </section>
    </PublicShell>
  );
}
