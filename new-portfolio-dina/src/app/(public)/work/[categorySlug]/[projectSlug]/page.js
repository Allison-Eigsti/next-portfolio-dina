import { cacheLife } from "next/cache";
import { notFound } from "next/navigation";
import JsonLd from "@/components/public/JsonLd";
import ProjectGallery from "@/components/public/ProjectGallery";
import {
  getProject,
  getPublishedProjectParams,
  getSettings,
} from "@/lib/public-data";
import {
  absoluteUrl,
  buildPageMetadata,
  getProjectSeo,
} from "@/lib/seo";

export async function generateStaticParams() {
  return getPublishedProjectParams();
}

export async function generateMetadata({ params }) {
  "use cache";
  cacheLife("max");

  const { categorySlug, projectSlug } = await params;
  const data = await getProject(categorySlug, projectSlug);

  if (!data) notFound();

  const settings = await getSettings();
  const seo = getProjectSeo(data.project, data.category, settings);

  return buildPageMetadata({
    title: seo.title,
    description: seo.description,
    path: `/work/${categorySlug}/${projectSlug}`,
    siteTitle: seo.siteTitle,
    image: seo.image,
    type: "article",
  });
}

export default async function ProjectPage({ params }) {
  const { categorySlug, projectSlug } = await params;
  const [data, settings] = await Promise.all([
    getProject(categorySlug, projectSlug),
    getSettings(),
  ]);

  if (!data) notFound();

  const { project, category } = data;
  const seo = getProjectSeo(project, category, settings);
  const dateCreated = project.year
    ? String(project.year)
    : project.updatedAt || undefined;

  const creativeWorkJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: seo.title,
    description: seo.description,
    creator: {
      "@type": "Person",
      name: seo.siteTitle,
    },
    url: absoluteUrl(`/work/${category.slug}/${project.slug}`),
    ...(dateCreated ? { dateCreated } : {}),
    ...(seo.image ? { image: seo.image.url } : {}),
    ...(project.tags.length > 0 ? { keywords: project.tags.join(", ") } : {}),
  };

  const details = [
    ["Client", project.client || "—"],
    ["Agency", project.agency || "—"],
    ["Year", project.year || "—"],
    [
      "Software",
      project.software.length > 0 ? project.software.join(", ") : "—",
    ],
  ];

  return (
    <div className="mx-auto max-w-6xl px-8 py-16">
      <JsonLd data={creativeWorkJsonLd} />

      <header className="mb-16">
        <h1 className="text-5xl font-black tracking-tight sm:text-7xl">
          {project.title}
        </h1>

        <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-gray-200 pt-6 sm:grid-cols-4">
          {details.map(([label, value]) => (
            <div key={label}>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-400">
                {label}
              </dt>
              <dd className="mt-1 text-sm text-gray-900">{value}</dd>
            </div>
          ))}
        </dl>

        {project.projectBriefing && (
          <p className="mt-12 max-w-6xl whitespace-pre-line text-lg font-light leading-relaxed text-gray-600">
            {project.projectBriefing}
          </p>
        )}
      </header>

      <ProjectGallery images={project.images} projectTitle={project.title} />
    </div>
  );
}
