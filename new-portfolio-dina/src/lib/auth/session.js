import "server-only";

import { cookies } from "next/headers";
import {
  COOKIE_NAME,
  signToken,
  TOKEN_TTL_SECONDS,
  verifyToken,
} from "./token";

export { COOKIE_NAME, TOKEN_TTL_SECONDS };

export async function createSession(userId) {
  const token = await signToken(userId);
  const cookieStore = await cookies();

  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TOKEN_TTL_SECONDS,
  });
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function verifySessionToken(token) {
  return verifyToken(token);
}
