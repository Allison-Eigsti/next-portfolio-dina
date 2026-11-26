import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { connectDB } from "@/lib/db";
import {
  serializeCategory,
  serializeProject,
  serializeSettings,
} from "@/lib/serialize";
import Category from "@/models/Category";
import Project from "@/models/Project";
import SiteSettings from "@/models/SiteSettings";

// Public reads are cached until layer 9 wires revalidateTag/revalidatePath.
// Every read still filters published content so drafts never leak publicly.
export async function getPublishedCategories() {
  "use cache";
  cacheLife("max");
  cacheTag("categories", "projects");

  await connectDB();

  const categoryIds = await Project.distinct("category", { published: true });

  if (categoryIds.length === 0) return [];

  const categories = await Category.find({ _id: { $in: categoryIds } })
    .sort({ displayOrder: 1, createdAt: 1 })
    .lean();

  return categories.map(serializeCategory).filter(Boolean);
}

export async function getCategoryWithProjects(slug) {
  "use cache";
  cacheLife("max");
  cacheTag(`category:${slug}`, "categories", "projects");

  await connectDB();

  const category = await Category.findOne({ slug }).lean();

  if (!category) return null;

  const projects = await Project.find({
    category: category._id,
    published: true,
  })
    .sort({ displayOrder: -1, createdAt: 1 })
    .lean();

  // A category with no published projects is treated as missing.
  if (projects.length === 0) return null;

  return {
    category: serializeCategory(category),
    projects: projects.map(serializeProject).filter(Boolean),
  };
}

export async function getProject(categorySlug, projectSlug) {
  "use cache";
  cacheLife("max");
  cacheTag(`category:${categorySlug}`, "categories", "projects");

  await connectDB();

  const category = await Category.findOne({ slug: categorySlug }).lean();

  if (!category) return null;

  const project = await Project.findOne({
    category: category._id,
    slug: projectSlug,
    published: true,
  }).lean();

  if (!project) return null;

  return {
    category: serializeCategory(category),
    project: serializeProject(project),
  };
}

export async function getPublishedProjectParams() {
  "use cache";
  cacheLife("max");
  cacheTag("categories", "projects");

  await connectDB();

  const projects = await Project.find({ published: true })
    .select("slug category")
    .populate("category", "slug")
    .sort({ createdAt: 1 })
    .lean();

  return projects
    .filter((project) => project.category?.slug)
    .map((project) => ({
      categorySlug: project.category.slug,
      projectSlug: project.slug,
    }));
}

export async function getSettings() {
  "use cache";
  cacheLife("max");
  cacheTag("settings");

  await connectDB();

  const settings = await SiteSettings.findOne({ key: "main" }).lean();

  return serializeSettings(settings);
}

function toIsoString(value) {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

// Sitemap data uses the same cache tags as the public pages so layer 9 can
// invalidate it alongside the pages it describes.
export async function getSitemapData() {
  "use cache";
  cacheLife("max");
  cacheTag("categories", "projects", "settings");

  await connectDB();

  const [categoryIds, settings] = await Promise.all([
    Project.distinct("category", { published: true }),
    SiteSettings.findOne({ key: "main" }).select("updatedAt").lean(),
  ]);

  const settingsUpdatedAt = toIsoString(settings?.updatedAt);

  if (categoryIds.length === 0) {
    return { categories: [], projects: [], settingsUpdatedAt };
  }

  const [categories, projects] = await Promise.all([
    Category.find({ _id: { $in: categoryIds } })
      .select("slug updatedAt")
      .sort({ displayOrder: 1, createdAt: 1 })
      .lean(),
    Project.find({ category: { $in: categoryIds }, published: true })
      .select("slug category updatedAt")
      .populate("category", "slug")
      .sort({ displayOrder: -1, createdAt: 1 })
      .lean(),
  ]);

  return {
    categories: categories
      .filter((category) => category?.slug)
      .map((category) => ({
        slug: category.slug,
        updatedAt: toIsoString(category.updatedAt),
      })),
    projects: projects
      .filter((project) => project?.slug && project.category?.slug)
      .map((project) => ({
        categorySlug: project.category.slug,
        projectSlug: project.slug,
        updatedAt: toIsoString(project.updatedAt),
      })),
    settingsUpdatedAt,
  };
}
