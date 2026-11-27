import { Suspense } from "react";
import AdminLoading from "@/components/admin/AdminLoading";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata = { title: "Dashboard" };

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Dashboard />
    </Suspense>
  );
}

async function Dashboard() {
  await requireAdmin();

  return (
    <div className="page-enter">
      <h1 className="text-3xl font-black tracking-tight text-black">Dashboard</h1>
      <p className="mt-3 text-base text-gray-600">
        Welcome. Manage the portfolio from here.
      </p>

      <ul className="mt-10 grid gap-4 sm:grid-cols-3">
        {[
          { href: "/admin/projects", label: "Projects" },
          { href: "/admin/categories", label: "Categories" },
          { href: "/admin/settings", label: "Settings" },
        ].map(({ href, label }) => (
          <li key={href}>
            <a
              href={href}
              className="block rounded-lg border border-gray-200 bg-white p-6 transition hover:border-black"
            >
              <span className="text-base font-black text-black">{label}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
