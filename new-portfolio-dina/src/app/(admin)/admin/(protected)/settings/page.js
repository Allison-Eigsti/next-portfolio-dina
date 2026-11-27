import { Suspense } from "react";
import AdminLoading from "@/components/admin/AdminLoading";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata = { title: "Settings" };

export default function AdminSettingsPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Settings />
    </Suspense>
  );
}

async function Settings() {
  await requireAdmin();

  return (
    <div className="page-enter">
      <h1 className="text-3xl font-black tracking-tight text-black">Settings</h1>
      <p className="mt-3 text-base text-gray-600">
        Site settings will be editable in the next layer.
      </p>
    </div>
  );
}
