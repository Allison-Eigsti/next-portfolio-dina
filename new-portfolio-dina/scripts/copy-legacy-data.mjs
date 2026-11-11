import mongoose from "mongoose";
import { connectDB } from "../src/lib/db.js";

const COLLECTIONS = ["categories", "users", "projects", "sitesettings"];

const apply = process.argv.includes("--apply");
const replace = process.argv.includes("--replace");
const sourceName = process.env.LEGACY_DB_NAME || "portfolioDina";

function log(message) {
  console.log(message);
}

async function main() {
  await connectDB();

  const client = mongoose.connection.getClient();
  const sourceDb = client.db(sourceName);
  const targetDb = mongoose.connection.db;
  const targetName = targetDb.databaseName;

  if (targetName === sourceName) {
    throw new Error(
      `Refusing to copy ${sourceName} onto itself. Check the database name in MONGO_URI.`,
    );
  }

  log(`Source database: ${sourceName}`);
  log(`Target database: ${targetName}`);
  log(apply ? "Mode: apply" : "Mode: dry run (pass --apply to write)");

  const plans = [];

  for (const name of COLLECTIONS) {
    plans.push({
      name,
      sourceCount: await sourceDb.collection(name).countDocuments(),
      targetCount: await targetDb.collection(name).countDocuments(),
    });
  }

  for (const plan of plans) {
    log(
      `${plan.name}: source=${plan.sourceCount}, target=${plan.targetCount}`,
    );
  }

  if (!apply) {
    log("No writes performed.");
    return;
  }

  for (const plan of plans) {
    if (plan.targetCount > 0 && !replace) {
      throw new Error(
        `Target collection "${plan.name}" is not empty. Re-run with --replace to overwrite it.`,
      );
    }
  }

  for (const plan of plans) {
    const target = targetDb.collection(plan.name);

    if (plan.targetCount > 0) {
      await target.deleteMany({});
    }

    if (plan.sourceCount === 0) {
      log(`${plan.name}: nothing to copy`);
      continue;
    }

    const documents = await sourceDb.collection(plan.name).find({}).toArray();
    await target.insertMany(documents, { ordered: true });
    log(`${plan.name}: copied ${documents.length}`);
  }

  log("Copy complete. Next: npm run db:migrate (dry run), then --apply.");
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
