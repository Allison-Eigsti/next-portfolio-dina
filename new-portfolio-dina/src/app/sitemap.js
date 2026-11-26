import { getSitemapData } from "@/lib/public-data";
import { absoluteUrl } from "@/lib/seo";

function entry(url, updatedAt, options = {}) {
  return {
    url,
    ...(updatedAt ? { lastModified: updatedAt } : {}),
    ...options,
  };
}

export default async function sitemap() {
  const { categories, projects, settingsUpdatedAt } = await getSitemapData();

  return [
    entry(absoluteUrl("/"), settingsUpdatedAt, {
      changeFrequency: "weekly",
      priority: 1,
    }),
    entry(absoluteUrl("/about"), settingsUpdatedAt, {
      changeFrequency: "yearly",
      priority: 0.5,
    }),
    entry(absoluteUrl("/contact"), settingsUpdatedAt, {
      changeFrequency: "yearly",
      priority: 0.5,
    }),
    ...categories.map((category) =>
      entry(
        absoluteUrl(`/work/${category.slug}`),
        category.updatedAt || settingsUpdatedAt,
        {
          changeFrequency: "weekly",
          priority: 0.7,
        },
      ),
    ),
    ...projects.map((project) =>
      entry(
        absoluteUrl(`/work/${project.categorySlug}/${project.projectSlug}`),
        project.updatedAt || settingsUpdatedAt,
        {
          changeFrequency: "monthly",
          priority: 0.6,
        },
      ),
    ),
  ];
}
