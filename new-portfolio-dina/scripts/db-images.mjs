import mongoose from "mongoose";
import { connectDB } from "../src/lib/db.js";
import { createBlurDataURL } from "../src/lib/cloudinary-blur.js";
import { getCloudinaryVersion } from "../src/lib/cloudinary-url.js";
import Category from "../src/models/Category.js";
import Project from "../src/models/Project.js";
import SiteSettings from "../src/models/SiteSettings.js";

const apply = process.argv.includes("--apply");
const force = process.argv.includes("--force");

// The legacy About page hardcodes this portrait. Store it in settings so the
// page can be data-driven and the admin can replace it later.
const PORTRAIT = {
  url: "https://res.cloudinary.com/snb0nqnu/image/upload/v1791638896/test2.png",
  publicId: "test2",
  alt: "Portrait of the designer",
  width: 1638,
  height: 1402,
};

const counters = {
  portrait: { pending: 0, updated: 0 },
  categoryThumbs: { pending: 0, updated: 0 },
  projectThumbs: { pending: 0, updated: 0 },
  projectImages: { pending: 0, updated: 0 },
};

const failures = [];
let skippedExisting = 0;

function needsBlur(image) {
  if (!image?.publicId) return false;

  const hasBlur =
    typeof image.blurDataURL === "string" &&
    image.blurDataURL.startsWith("data:image/");

  return force || !hasBlur;
}

async function backfill({ kind, label, image, update }) {
  if (!image) return;

  if (!image.publicId) {
    failures.push({ label, error: "missing publicId" });
    return;
  }

  if (!needsBlur(image)) {
    skippedExisting += 1;
    return;
  }

  counters[kind].pending += 1;

  if (!apply) return;

  try {
    const blurDataURL = await createBlurDataURL(image.publicId, {
      version: getCloudinaryVersion(image.url),
    });
    await update(blurDataURL);
    counters[kind].updated += 1;
    console.log(`updated ${label}`);
  } catch (error) {
    failures.push({ label, publicId: image.publicId, error: error.message });
    console.error(`failed ${label}: ${error.message}`);
  }
}

async function main() {
  const connection = await connectDB();

  console.log(`Database: ${connection.name}`);
  console.log(apply ? "Mode: apply" : "Mode: dry run (pass --apply to write)");

  const settings = await SiteSettings.findOne({ key: "main" });

  if (!settings) {
    console.warn("No SiteSettings document found. Run db:seed first.");
  } else {
    let portrait = settings.about?.portrait;

    if (!portrait?.publicId) {
      portrait = PORTRAIT;

      if (apply) {
        await SiteSettings.updateOne(
          { _id: settings._id },
          { $set: { "about.portrait": PORTRAIT } },
        );
        console.log(`added settings.about.portrait (${PORTRAIT.publicId})`);
      }
    }

    await backfill({
      kind: "portrait",
      label: `settings.about.portrait (${portrait.publicId})`,
      image: portrait,
      update: (blurDataURL) =>
        SiteSettings.updateOne(
          { _id: settings._id },
          { $set: { "about.portrait.blurDataURL": blurDataURL } },
        ),
    });
  }

  const categories = await Category.find({}).lean();

  for (const category of categories) {
    await backfill({
      kind: "categoryThumbs",
      label: `category ${category.slug ?? category._id} thumbnail`,
      image: category.thumbnail,
      update: (blurDataURL) =>
        Category.updateOne(
          { _id: category._id },
          { $set: { "thumbnail.blurDataURL": blurDataURL } },
        ),
    });
  }

  const projects = await Project.find({}).lean();

  for (const project of projects) {
    await backfill({
      kind: "projectThumbs",
      label: `project ${project.slug ?? project._id} thumbnail`,
      image: project.thumbnail,
      update: (blurDataURL) =>
        Project.updateOne(
          { _id: project._id },
          { $set: { "thumbnail.blurDataURL": blurDataURL } },
        ),
    });

    for (const image of project.images ?? []) {
      const filter = image._id
        ? { _id: project._id, "images._id": image._id }
        : { _id: project._id, "images.publicId": image.publicId };

      await backfill({
        kind: "projectImages",
        label: `project ${project.slug ?? project._id} image ${image._id ?? image.publicId}`,
        image,
        update: (blurDataURL) =>
          Project.updateOne(filter, {
            $set: { "images.$.blurDataURL": blurDataURL },
          }),
      });
    }
  }

  const pending = Object.values(counters).reduce(
    (total, counter) => total + counter.pending,
    0,
  );

  console.log(
    JSON.stringify(
      {
        mode: apply ? "apply" : "dry-run",
        counters,
        pending,
        skippedExisting,
        failures,
      },
      null,
      2,
    ),
  );

  if (!apply) {
    console.log(`${pending} blur placeholder(s) to backfill. Re-run with --apply.`);
  }

  if (failures.length > 0) {
    console.error(`${failures.length} image(s) could not be processed.`);
    process.exitCode = 1;
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await mongoose.disconnect();
  });
