import { hash } from "bcryptjs";
import mongoose from "mongoose";
import User from "../src/models/User.js";

const resetPassword = process.argv.includes("--reset-password");
const SALT_ROUNDS = 12;

// Plain Node scripts must not import src/lib/db.js: it uses `server-only`,
// which Next resolves internally but plain Node cannot resolve. One-shot
// scripts only need a simple connection and disconnect.
async function connectForScript() {
  const uri = process.env.MONGO_URI?.trim();

  if (!uri) throw new Error("MONGO_URI is not set. Add it to .env.local.");

  await mongoose.connect(uri, {
    bufferCommands: false,
    serverSelectionTimeoutMS: 10_000,
  });
}

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || email?.split("@")[0] || "Admin";

  if (!email || !password) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD in .env.local first.");
  }

  if (password.length < 14) {
    throw new Error("ADMIN_PASSWORD must be at least 14 characters.");
  }

  if (Buffer.byteLength(password, "utf8") > 72) {
  throw new Error("ADMIN_PASSWORD must be 72 bytes or fewer (bcrypt limit).");
}

  await connectForScript();

  const existing = await User.findOne({ email }).select("+passwordHash");

  if (existing && !resetPassword) {
    console.log(`Admin user already exists: ${email}. Nothing to do.`);
    return;
  }

  const passwordHash = await hash(password, SALT_ROUNDS);

  if (existing) {
    await User.updateOne(
      { _id: existing._id },
      {
        $set: {
          passwordHash,
          failedLoginAttempts: 0,
          lockedUntil: null,
        },
        // Drop the legacy Express field from the same document.
        $unset: { password: "" },
      },
      { strict: false },
    );
    console.log(`Admin password reset for ${email}.`);
    return;
  }
  await User.create({ name, email, passwordHash, role: "admin" });
  console.log(`Admin user created: ${email}.`);

  
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
