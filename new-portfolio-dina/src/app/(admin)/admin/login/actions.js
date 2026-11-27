"use server";

import { redirect } from "next/navigation";
import {
  authenticate,
  validateCredentialsInput,
} from "@/lib/auth/credentials";
import { createSession } from "@/lib/auth/session";

const GENERIC_ERROR = "Invalid email or password.";
const LOCKED_ERROR = "Too many failed attempts. Try again later.";

export async function loginAction(_previousState, formData) {
  const { normalizedEmail, valid } = validateCredentialsInput(
    formData.get("email"),
    formData.get("password"),
  );

  // Do not distinguish bad input from a bad account.
  if (!valid) {
    return {
      error: GENERIC_ERROR,
      fieldErrors: { email: GENERIC_ERROR, password: GENERIC_ERROR },
    };
  }

  const result = await authenticate({
    email: normalizedEmail,
    password: formData.get("password"),
  });

  if (!result.ok) {
    const message = result.reason === "locked" ? LOCKED_ERROR : GENERIC_ERROR;
    return {
      error: message,
      fieldErrors: { email: message, password: message },
    };
  }

  await createSession(result.userId);

  redirect("/admin");
}
