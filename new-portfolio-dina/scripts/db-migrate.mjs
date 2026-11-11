import mongoose from "mongoose";
import { imageSize } from "image-size";
import { connectDB } from "../src/lib/db.js";
import Category from "../src/models/Category.js";
import Project from "../src/models/Project.js";
import SiteSettings from "../src/models/SiteSettings.js";
import User from "../src/models/User.js";

const apply = process.argv.includes("--apply");
const keepLegacyFields = process.argv.includes("--keep-legacy-fields");
const FETCH_TIMEOUT_MS = 15_000;

function imageNeedsSize(image) {
  if (!image || !image.url) return false;

  return (
    !Number.isFinite(image.width) ||
    image.width <= 0 ||
    !Number.isFinite(image.height) ||
    image.height <= 0
  );
}

async function fetchDimensions(image) {
  const response = await fetch(image.url, {
    headers: { Accept: "image/*" },
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const buffer = Buffer.from(await response.arrayBuffer());
  const { width, height } = imageSize(buffer);

  if (!width || !height) {
    throw new Error("Image dimensions could not be detected");
  }

  return { width, height };
}

function projectImageFilter(projectId, image) {
  const filter = { _id: projectId };

  if (image._id) {
    filter["images._id"] = image._id;
  } else {
    filter["images.publicId"] = image.publicId;
  }

  return filter;
}

async function main() {
  const connection = await connectDB();
  const summary = {
    settingsDocuments: 0,
    settingsKeyMissing: 0,
    categories: 0,
    categoryThumbsMissing: 0,
    categoryOrdersMissing: 0,
    categoryOrdersBackfilled: 0,
    projects: 0,
    projectThumbsMissing: 0,
    projectImagesMissing: 0,
    imagesUpdated: 0,
    imageFailures: [],
    legacyFieldsRemoved: null,
  };

  console.log(`Database: ${connection.name}`);
  console.log(apply ? "Mode: apply" : "Mode: dry run (pass --apply to write)");

  // 1. Settings singleton key
  const settingsDocuments = await SiteSettings.collection.find({}).toArray();
  summary.settingsDocuments = settingsDocuments.length;
  summary.settingsKeyMissing = settingsDocuments.filter(
    (document) => document.key !== "main",
  ).length;

  if (summary.settingsDocuments > 1) {
    throw new Error(
      `Expected at most one SiteSettings document, found ${summary.settingsDocuments}.`,
    );
  }

  if (apply && summary.settingsKeyMissing > 0) {
    await SiteSettings.collection.updateMany(
      { key: { $ne: "main" } },
      { $set: { key: "main" } },
    );
  }

  // 2. Category thumbnails
  const categories = await Category.find({}).lean();
  summary.categories = categories.length;

  const categoriesMissingOrder = categories.filter(
    (category) => !Number.isFinite(category.displayOrder),
  );
  summary.categoryOrdersMissing = categoriesMissingOrder.length;

  if (apply && categoriesMissingOrder.length > 0) {
    const existingOrders = categories
      .filter((category) => Number.isFinite(category.displayOrder))
      .map((category) => category.displayOrder);
    let nextOrder =
      existingOrders.length > 0 ? Math.max(...existingOrders) + 1 : 1;

    const orderedMissing = [...categoriesMissingOrder].sort(
      (a, b) =>
        (a.createdAt ? new Date(a.createdAt).getTime() : 0) -
          (b.createdAt ? new Date(b.createdAt).getTime() : 0) ||
        String(a._id).localeCompare(String(b._id)),
    );

    const result = await Category.bulkWrite(
      orderedMissing.map((category) => ({
        updateOne: {
          filter: { _id: category._id },
          update: { $set: { displayOrder: nextOrder++ } },
        },
      })),
    );

    summary.categoryOrdersBackfilled = result.modifiedCount;
  }

  for (const category of categories) {
    if (!imageNeedsSize(category.thumbnail)) continue;

    summary.categoryThumbsMissing += 1;

    if (!apply) continue;

    try {
      const dimensions = await fetchDimensions(category.thumbnail);

      await Category.updateOne(
        { _id: category._id },
        {
          $set: {
            "thumbnail.width": dimensions.width,
            "thumbnail.height": dimensions.height,
          },
        },
      );

      summary.imagesUpdated += 1;
    } catch (error) {
      summary.imageFailures.push({
        type: "category thumbnail",
        id: String(category._id),
        publicId: category.thumbnail.publicId,
        error: error.message,
      });
    }
  }

  // 3. Project thumbnails and images
  const projects = await Project.find({}).lean();
  summary.projects = projects.length;

  for (const project of projects) {
    if (imageNeedsSize(project.thumbnail)) {
      summary.projectThumbsMissing += 1;

      if (apply) {
        try {
          const dimensions = await fetchDimensions(project.thumbnail);

          await Project.updateOne(
            { _id: project._id },
            {
              $set: {
                "thumbnail.width": dimensions.width,
                "thumbnail.height": dimensions.height,
              },
            },
          );

          summary.imagesUpdated += 1;
        } catch (error) {
          summary.imageFailures.push({
            type: "project thumbnail",
            id: String(project._id),
            publicId: project.thumbnail.publicId,
            error: error.message,
          });
        }
      }
    }

    for (const image of project.images ?? []) {
      if (!imageNeedsSize(image)) continue;

      summary.projectImagesMissing += 1;

      if (!apply) continue;

      try {
        const dimensions = await fetchDimensions(image);

        await Project.updateOne(projectImageFilter(project._id, image), {
          $set: {
            "images.$.width": dimensions.width,
            "images.$.height": dimensions.height,
          },
        });

        summary.imagesUpdated += 1;
      } catch (error) {
        summary.imageFailures.push({
          type: "project image",
          id: String(image._id),
          publicId: image.publicId,
          error: error.message,
        });
      }
    }
  }

  // 4. Remove fields that are no longer part of the models
  if (apply) {
    summary.legacyFieldsRemoved = {
      projectLayout: 0,
    };

    if (!keepLegacyFields) {
      const projectCleanup = await Project.collection.updateMany(
        {},
        { $unset: { layout: "" } },
      );

      summary.legacyFieldsRemoved.projectLayout = projectCleanup.modifiedCount;
    }
  }

  // 5. Indexes. Run after the settings key backfill so the unique key index
  // can be created successfully.
  if (apply) {
    await Promise.all([
      Category.createIndexes(),
      Project.createIndexes(),
      SiteSettings.createIndexes(),
      User.createIndexes(),
    ]);
  }

  console.log(JSON.stringify(summary, null, 2));

  if (summary.imageFailures.length > 0) {
    console.error(
      `${summary.imageFailures.length} image(s) could not be updated. Fix the URLs and re-run.`,
    );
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
