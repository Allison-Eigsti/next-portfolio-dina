import { Suspense } from "react";
import AdminLoading from "@/components/admin/AdminLoading";
import { requireAdmin } from "@/lib/auth/dal";
import { getSettings } from "@/lib/public-data";
import { logout } from "./actions";

const links = [
  { href: "/admin/projects", label: "Projects" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/settings", label: "Settings" },
];

// The fallback becomes the prerendered shell; the auth check and the whole
// admin shell stream in only after the request's cookie has been verified.
export default function ProtectedAdminLayout({ children }) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminShell>{children}</AdminShell>
    </Suspense>
  );
}

async function AdminShell({ children }) {
  await requireAdmin();

  const settings = await getSettings();
  const siteTitle = settings?.siteTitle || "Portfolio";

  return (
    <div className="mx-auto flex min-h-svh w-full max-w-6xl flex-col px-6">
      <header className="border-b border-gray-200 bg-white">
        <nav
          aria-label="Admin"
          className="flex flex-wrap items-center justify-between gap-3 py-4"
        >
          <a
            href="/admin"
            className="text-lg font-black tracking-tight text-black"
          >
            {siteTitle}
          </a>

          <div className="flex flex-wrap items-center gap-1">
            {links.map(({ href, label }) => (
              <a
                key={href}
                href={href}
                className="rounded-md px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
              >
                {label}
              </a>
            ))}

            <form action={logout}>
              <button
                type="submit"
                className="rounded-md px-3 py-2 text-sm font-medium text-gray-600 transition hover:bg-gray-100 hover:text-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
              >
                Log out
              </button>
            </form>
          </div>
        </nav>
      </header>

      <main className="flex-1 py-12">{children}</main>
    </div>
  );
}
