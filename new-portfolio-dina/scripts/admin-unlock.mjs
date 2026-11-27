import mongoose from "mongoose";
import User from "../src/models/User.js";

// Plain Node scripts must not import src/lib/db.js: it uses `server-only`,
// which Next resolves internally but plain Node cannot resolve.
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

  if (!email) {
    throw new Error("Set ADMIN_EMAIL in .env.local first.");
  }

  await connectForScript();

  const result = await User.updateOne(
    { email },
    { $set: { failedLoginAttempts: 0, lockedUntil: null } },
  );

  console.log(
    result.matchedCount
      ? `Admin ${email} unlocked.`
      : `No admin user found for ${email}.`,
  );
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
