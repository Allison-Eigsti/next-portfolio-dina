import Link from "next/link";
import CloudImage from "@/components/CloudImage";

export default function ProjectCard({ project, categorySlug }) {
  return (
    <Link
      href={`/work/${categorySlug}/${project.slug}`}
      className="group block focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
    >
      <div className="aspect-[4/3] overflow-hidden sm:aspect-[3/2]">
        {project.thumbnail ? (
          <CloudImage
            image={project.thumbnail}
            alt={project.thumbnail.alt || project.title}
            sizes="(min-width: 896px) 848px, calc(100vw - 3rem)"
            aspect={3 / 2}
            crop="fill"
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="block h-full w-full bg-gray-100" aria-hidden="true" />
        )}
      </div>

      <div className="flex justify-between gap-4">
        <p className="mt-3 text-sm font-medium uppercase tracking-wide text-gray-400 transition-colors duration-300 group-hover:text-gray-900">
          {project.client}
        </p>
        <p className="mt-3 text-sm font-medium uppercase tracking-wide text-gray-400 transition-colors duration-300 group-hover:text-gray-900">
          {project.year}
        </p>
      </div>
    </Link>
  );
}
