import "server-only";

import { compare } from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { DUMMY_PASSWORD_HASH } from "./dummy-hash";

const MAX_EMAIL_LENGTH = 254;
const MAX_PASSWORD_BYTES = 72; // bcrypt ignores anything past 72 bytes.
const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;

export function validateCredentialsInput(email, password) {
  const normalizedEmail =
    typeof email === "string" ? email.trim().toLowerCase() : "";
  const hasValidEmail =
    normalizedEmail.length > 0 &&
    normalizedEmail.length <= MAX_EMAIL_LENGTH &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail);
  const passwordBytes =
    typeof password === "string" ? Buffer.byteLength(password, "utf8") : 0;
  const hasValidPassword = passwordBytes > 0 && passwordBytes <= MAX_PASSWORD_BYTES;

  return { normalizedEmail, valid: hasValidEmail && hasValidPassword };
}

export async function authenticate({ email, password }) {
  await connectDB();

  const user = await User.findOne({ email }).select("+passwordHash").lean();

  // Always run a bcrypt comparison, even when the email is unknown or the
  // account is locked, so response time does not reveal which emails exist.
  const hashToCheck = user?.passwordHash || DUMMY_PASSWORD_HASH;
  const passwordMatches = await compare(password, hashToCheck);

  if (user?.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    return { ok: false, reason: "locked" };
  }

  if (!user || user.role !== "admin" || !user.passwordHash || !passwordMatches) {
    if (user) await recordFailedAttempt(user._id);
    return { ok: false };
  }

  await User.updateOne(
    { _id: user._id },
    { $set: { failedLoginAttempts: 0, lockedUntil: null } },
  );

  return { ok: true, userId: user._id.toString() };
}

// Atomic `$inc` on the counter; the lock is applied once the threshold is hit.
async function recordFailedAttempt(userId) {
  const updated = await User.findOneAndUpdate(
    { _id: userId },
    { $inc: { failedLoginAttempts: 1 } },
    { new: true, select: "failedLoginAttempts lockedUntil" },
  );

  if (
    updated?.failedLoginAttempts >= MAX_ATTEMPTS &&
    !updated.lockedUntil
  ) {
    await User.updateOne(
      { _id: userId },
      { $set: { lockedUntil: new Date(Date.now() + LOCK_DURATION_MS) } },
    );
  }
}
