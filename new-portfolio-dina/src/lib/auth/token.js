import { SignJWT, jwtVerify } from "jose";

export const COOKIE_NAME = "admin_session";
export const TOKEN_TTL_SECONDS = 7 * 24 * 60 * 60;

function getSecretKey() {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    // Never include the value itself, even when it is present but too short.
    throw new Error(
      "JWT_SECRET must be set and at least 32 characters long. Add it to .env.local (and to the Vercel build environment).",
    );
  }

  return new TextEncoder().encode(secret);
}

// Validate at module load so a bad configuration fails loudly at startup.
// This module has no cookies/DB imports so the proxy can use it as its first gate.
const secretKey = getSecretKey();

export async function signToken(userId) {
  return new SignJWT({ sub: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey);
}

export async function verifyToken(token) {
  if (typeof token !== "string" || !token) return null;

  try {
    const { payload } = await jwtVerify(token, secretKey, {
      algorithms: ["HS256"],
    });

    if (typeof payload.sub !== "string" || !payload.sub) return null;

    return { userId: payload.sub };
  } catch {
    // Invalid signature, expired, malformed, or wrong algorithm.
    return null;
  }
}
