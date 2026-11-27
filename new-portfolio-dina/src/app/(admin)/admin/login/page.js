import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";
import { verifySession } from "@/lib/auth/dal";

export const metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function LoginPage() {
  // This page deliberately does the logged-in redirect itself. The proxy must
  // not do it, because it cannot tell whether the user still exists in Mongo.
  const session = await verifySession();

  if (session) redirect("/admin");

  return (
    <div className="flex min-h-[70vh] items-center justify-center px-6 py-16">
      <div className="w-full max-w-md">
        <div className="mb-10 text-center">
          <h1 className="text-3xl font-black tracking-tight text-black">
            Administration
          </h1>

          <p className="mt-4 text-lg font-black text-black">Sign in</p>

          <p className="mt-2 text-sm leading-6 text-gray-500">
            Sign in to manage the portfolio content.
          </p>
        </div>

        <LoginForm />

        <p className="mt-8 text-center text-xs text-gray-400">
          Admin access only
        </p>
      </div>
    </div>
  );
}
