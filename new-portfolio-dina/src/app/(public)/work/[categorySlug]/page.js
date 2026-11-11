import { notFound } from "next/navigation";
import ProjectCard from "@/components/public/ProjectCard";
import {
  getCategoryWithProjects,
  getPublishedCategories,
} from "@/lib/public-data";

export async function generateStaticParams() {
  const categories = await getPublishedCategories();

  return categories.map((category) => ({ categorySlug: category.slug }));
}

export default async function CategoryPage({ params }) {
  const { categorySlug } = await params;
  const data = await getCategoryWithProjects(categorySlug);

  if (!data) notFound();

  const { category, projects } = data;

  return (
    <div className="mx-auto max-w-4xl px-6 py-16">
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
