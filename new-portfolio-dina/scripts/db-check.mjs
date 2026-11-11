import mongoose from "mongoose";
import { connectDB } from "../src/lib/db.js";
import Category from "../src/models/Category.js";
import Project from "../src/models/Project.js";
import SiteSettings from "../src/models/SiteSettings.js";
import User from "../src/models/User.js";

const checks = [];

function check(name, ok, detail = "") {
  checks.push({ name, ok, detail });
}

function hasIndex(indexes, key, unique = false) {
  return indexes.some((index) => {
    const sameKey = JSON.stringify(index.key) === JSON.stringify(key);
    return sameKey && (!unique || index.unique === true);
  });
}

async function validates(document, paths) {
  try {
    await document.validate(paths);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const connection = await connectDB();
  const maxYear = new Date().getFullYear() + 1;

  const counts = {
    categories: await Category.countDocuments(),
    projects: await Project.countDocuments(),
    users: await User.countDocuments(),
    settings: await SiteSettings.countDocuments(),
  };

  const settingsWithMainKey = await SiteSettings.countDocuments({
    key: "main",
  });

  const categoryThumbsMissing = await Category.countDocuments({
    thumbnail: { $exists: true, $ne: null },
    $or: [
      { "thumbnail.width": { $exists: false } },
      { "thumbnail.height": { $exists: false } },
    ],
  });

  const projectThumbsMissing = await Project.countDocuments({
    thumbnail: { $exists: true, $ne: null },
    $or: [
      { "thumbnail.width": { $exists: false } },
      { "thumbnail.height": { $exists: false } },
    ],
  });

  const projectImagesMissing = await Project.countDocuments({
    images: {
      $elemMatch: {
        $or: [{ width: { $exists: false } }, { height: { $exists: false } }],
      },
    },
  });

  const projectOrdersMissing = await Project.countDocuments({
    displayOrder: { $exists: false },
  });

  const categoryOrdersMissing = await Category.countDocuments({
    displayOrder: { $exists: false },
  });

  const projectPublishedMissing = await Project.countDocuments({
    published: { $exists: false },
  });

  const categoryThumbsMissingBlur = await Category.countDocuments({
    thumbnail: { $exists: true, $ne: null },
    $or: [
      { "thumbnail.blurDataURL": { $exists: false } },
      { "thumbnail.blurDataURL": null },
      { "thumbnail.blurDataURL": "" },
    ],
  });

  const projectThumbsMissingBlur = await Project.countDocuments({
    thumbnail: { $exists: true, $ne: null },
    $or: [
      { "thumbnail.blurDataURL": { $exists: false } },
      { "thumbnail.blurDataURL": null },
      { "thumbnail.blurDataURL": "" },
    ],
  });

  const projectImagesBlurMissing = await Project.countDocuments({
    images: {
      $elemMatch: {
        $or: [
          { blurDataURL: { $exists: false } },
          { blurDataURL: null },
          { blurDataURL: "" },
        ],
      },
    },
  });

  const settingsPortraitMissing =
    counts.settings > 0
      ? await SiteSettings.countDocuments({
          $or: [
            { "about.portrait.publicId": { $exists: false } },
            { "about.portrait.publicId": null },
            { "about.portrait.publicId": "" },
          ],
        })
      : 0;

  const settingsPortraitDimensionsMissing =
    counts.settings > 0
      ? await SiteSettings.countDocuments({
          "about.portrait.publicId": { $exists: true },
          $or: [
            { "about.portrait.width": { $exists: false } },
            { "about.portrait.height": { $exists: false } },
          ],
        })
      : 0;

  const settingsPortraitBlurMissing =
    counts.settings > 0
      ? await SiteSettings.countDocuments({
          "about.portrait.publicId": { $exists: true },
          $or: [
            { "about.portrait.blurDataURL": { $exists: false } },
            { "about.portrait.blurDataURL": null },
            { "about.portrait.blurDataURL": "" },
          ],
        })
      : 0;

  const indexes = {
    categories: await Category.collection.indexes(),
    projects: await Project.collection.indexes(),
    users: await User.collection.indexes(),
    settings: await SiteSettings.collection.indexes(),
  };

  const baseProject = {
    title: "validation-test",
    slug: "validation-test",
    category: new mongoose.Types.ObjectId(),
    createdBy: new mongoose.Types.ObjectId(),
  };

  const yearPasses = await validates(
    new Project({ ...baseProject, year: maxYear }),
    "year",
  );
  const yearFails = !(await validates(
    new Project({ ...baseProject, year: maxYear + 1 }),
    "year",
  ));
  const missingImageSizeFails = !(await validates(
    new Project({
      ...baseProject,
      images: [{ url: "https://example.com/test.jpg", publicId: "test" }],
    }),
    "images",
  ));
  const httpSocialLinkFails = !(await validates(
    new SiteSettings({
      siteTitle: "validation-test",
      about: { bio: "validation-test" },
      contact: { email: "test@example.com" },
      socialLinks: { linkedin: "http://example.com" },
    }),
    "socialLinks.linkedin",
  ));
  const httpsSocialLinkPasses = await validates(
    new SiteSettings({
      siteTitle: "validation-test",
      about: { bio: "validation-test" },
      contact: { email: "test@example.com" },
      socialLinks: { linkedin: "https://example.com" },
    }),
    "socialLinks.linkedin",
  );

  check("settings has at most one document", counts.settings <= 1, `${counts.settings} found`);
  check(
    "settings key is set",
    counts.settings === 0 || settingsWithMainKey === counts.settings,
    `${settingsWithMainKey}/${counts.settings} with key="main"`,
  );
  check("category thumbnails have dimensions", categoryThumbsMissing === 0, `${categoryThumbsMissing} missing`);
  check("project thumbnails have dimensions", projectThumbsMissing === 0, `${projectThumbsMissing} missing`);
  check("project images have dimensions", projectImagesMissing === 0, `${projectImagesMissing} projects missing dimensions`);
  check("projects have displayOrder", projectOrdersMissing === 0, `${projectOrdersMissing} missing`);
  check("categories have displayOrder", categoryOrdersMissing === 0, `${categoryOrdersMissing} missing`);
  check("projects have a published flag", projectPublishedMissing === 0, `${projectPublishedMissing} missing`);
  check("settings portrait is set", settingsPortraitMissing === 0, `${settingsPortraitMissing} missing`);
  check(
    "settings portrait has dimensions",
    settingsPortraitDimensionsMissing === 0,
    `${settingsPortraitDimensionsMissing} missing`,
  );
  check(
    "settings portrait has a blur placeholder",
    settingsPortraitBlurMissing === 0,
    `${settingsPortraitBlurMissing} missing`,
  );
  check(
    "category thumbnails have blur placeholders",
    categoryThumbsMissingBlur === 0,
    `${categoryThumbsMissingBlur} missing`,
  );
  check(
    "project thumbnails have blur placeholders",
    projectThumbsMissingBlur === 0,
    `${projectThumbsMissingBlur} missing`,
  );
  check(
    "project images have blur placeholders",
    projectImagesBlurMissing === 0,
    `${projectImagesBlurMissing} projects missing blur`,
  );
  check(
    "project category/displayOrder index exists",
    hasIndex(indexes.projects, { category: 1, displayOrder: 1 }),
  );
  check(
    "category displayOrder index exists",
    hasIndex(indexes.categories, { displayOrder: 1, createdAt: 1 }),
  );
  check(
    "settings key index is unique",
    hasIndex(indexes.settings, { key: 1 }, true),
  );
  check("category slug index is unique", hasIndex(indexes.categories, { slug: 1 }, true));
  check("project slug index is unique", hasIndex(indexes.projects, { slug: 1 }, true));
  check("user email index is unique", hasIndex(indexes.users, { email: 1 }, true));
  check(`year ${maxYear} validates`, yearPasses);
  check(`year ${maxYear + 1} is rejected`, yearFails);
  check("image without width/height is rejected", missingImageSizeFails);
  check("http:// social link is rejected", httpSocialLinkFails);
  check("https:// social link validates", httpsSocialLinkPasses);

  console.log(`Database: ${connection.name}`);
  console.log(
    `Counts: ${counts.categories} categories, ${counts.projects} projects, ${counts.users} users, ${counts.settings} settings`,
  );

  for (const item of checks) {
    const label = item.ok ? "PASS" : "FAIL";
    console.log(`${label} ${item.name}${item.detail ? ` (${item.detail})` : ""}`);
  }

  const failures = checks.filter((item) => !item.ok);

  if (failures.length > 0) {
    console.error(`${failures.length} check(s) failed.`);
    process.exitCode = 1;
  } else {
    console.log("All checks passed.");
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
