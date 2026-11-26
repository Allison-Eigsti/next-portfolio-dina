import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import JsonLd from "@/components/public/JsonLd";
import ProjectCard from "@/components/public/ProjectCard";
import {
  getCategoryWithProjects,
  getPublishedCategories,
  getSettings,
} from "@/lib/public-data";
import {
  absoluteUrl,
  buildPageMetadata,
  getCategorySeo,
} from "@/lib/seo";

export async function generateStaticParams() {
  const categories = await getPublishedCategories();

  return categories.map((category) => ({ categorySlug: category.slug }));
}

export async function generateMetadata({ params }) {
  "use cache";
  cacheLife("max");

  const { categorySlug } = await params;
  const data = await getCategoryWithProjects(categorySlug);

  if (!data) notFound();

  const settings = await getSettings();
  const seo = getCategorySeo(data.category, settings);

  return buildPageMetadata({
    title: seo.title,
    description: seo.description,
    path: `/work/${categorySlug}`,
    siteTitle: seo.siteTitle,
    image: seo.image,
  });
}

export default async function CategoryPage({ params }) {
  const { categorySlug } = await params;
  const [data, settings] = await Promise.all([
    getCategoryWithProjects(categorySlug),
    getSettings(),
  ]);

  if (!data) notFound();

  const { category, projects } = data;
  const seo = getCategorySeo(category, settings);

  const collectionJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: seo.title,
    description: seo.description,
    url: absoluteUrl(`/work/${category.slug}`),
    ...(seo.image ? { image: seo.image.url } : {}),
  };

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
      <JsonLd data={collectionJsonLd} />

      <header className="mb-16">
        <h1 className="mb-2 text-5xl font-black tracking-tight sm:text-7xl">
          {category.name}
        </h1>
        {category.description && (
          <h2 className="mb-8 text-lg font-light tracking-wide text-gray-400">
            {category.description}
          </h2>
        )}
      </header>

      <div className="flex flex-col gap-20">
        {projects.map((project) => (
          <ProjectCard
            key={project._id}
            project={project}
            categorySlug={category.slug}
          />
        ))}
      </div>
    </div>
  );
}
