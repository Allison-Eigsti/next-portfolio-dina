"use server";

import { redirect } from "next/navigation";
import { requireAdminAction } from "@/lib/auth/dal";
import { deleteSession } from "@/lib/auth/session";

export async function logout() {
  await requireAdminAction();
  await deleteSession();

  redirect("/admin/login");
}
