import { notFound } from "next/navigation";
import ProjectGallery from "@/components/public/ProjectGallery";
import { getProject, getPublishedProjectParams } from "@/lib/public-data";

export async function generateStaticParams() {
  return getPublishedProjectParams();
}

export default async function ProjectPage({ params }) {
  const { categorySlug, projectSlug } = await params;
  const data = await getProject(categorySlug, projectSlug);

  if (!data) notFound();

  const { project } = data;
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
