import { Suspense } from "react";
import AdminLoading from "@/components/admin/AdminLoading";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata = { title: "Projects" };

export default function AdminProjectsPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Projects />
    </Suspense>
  );
}

async function Projects() {
  await requireAdmin();

  return (
    <div className="page-enter">
      <h1 className="text-3xl font-black tracking-tight text-black">Projects</h1>
      <p className="mt-3 text-base text-gray-600">
        Project management will be added in the next layer.
      </p>
    </div>
  );
}
