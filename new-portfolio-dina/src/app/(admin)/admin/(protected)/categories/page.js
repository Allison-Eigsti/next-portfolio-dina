import { Suspense } from "react";
import AdminLoading from "@/components/admin/AdminLoading";
import { requireAdmin } from "@/lib/auth/dal";

export const metadata = { title: "Categories" };

export default function AdminCategoriesPage() {
  return (
    <Suspense fallback={<AdminLoading />}>
      <Categories />
    </Suspense>
  );
}

async function Categories() {
  await requireAdmin();

  return (
    <div className="page-enter">
      <h1 className="text-3xl font-black tracking-tight text-black">
        Categories
      </h1>
      <p className="mt-3 text-base text-gray-600">
        Category management will be added in the next layer.
      </p>
    </div>
  );
}
