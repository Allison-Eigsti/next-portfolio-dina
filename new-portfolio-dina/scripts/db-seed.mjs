import mongoose from "mongoose";
import { connectDB } from "../src/lib/db.js";
import SiteSettings from "../src/models/SiteSettings.js";

async function main() {
  await connectDB();

  const existing =
    (await SiteSettings.findOne({ key: "main" })) ??
    (await SiteSettings.findOne({}));

  if (existing) {
    console.log("Site settings already exist. Nothing to seed.");
    return;
  }

  const siteTitle = process.env.SEED_SITE_TITLE;
  const email = process.env.SEED_SITE_EMAIL;
  const bio = process.env.SEED_SITE_BIO;

  if (!siteTitle || !email || !bio) {
    throw new Error(
      "Set SEED_SITE_TITLE, SEED_SITE_EMAIL, and SEED_SITE_BIO to seed an empty database.",
    );
  }

  const settings = await SiteSettings.findOneAndUpdate(
    { key: "main" },
    {
      $setOnInsert: {
        key: "main",
        siteTitle,
        about: { bio },
        contact: { email },
      },
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
      runValidators: true,
    },
  );

  console.log(`Site settings created for "${settings.siteTitle}".`);
}

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
