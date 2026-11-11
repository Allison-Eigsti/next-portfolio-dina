import Link from "next/link";
import CloudImage from "@/components/CloudImage";

export default function ProjectThumbnail({ category, preload = false }) {
  return (
    <Link
      href={`/work/${category.slug}`}
      className="relative block aspect-square overflow-hidden transition-transform duration-300 hover:z-10 hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900"
    >
      {category.thumbnail ? (
        <CloudImage
          image={category.thumbnail}
          alt={category.thumbnail.alt || category.name}
          sizes="(min-width: 1536px) 344px, (min-width: 1280px) 280px, (min-width: 640px) calc(25vw - 40px), calc(45vw - 29px)"
          aspect={1}
          crop="fill"
          preload={preload}
          loading={preload ? "eager" : "lazy"}
          fetchPriority={preload ? "high" : "auto"}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="block h-full w-full bg-gray-100" aria-hidden="true" />
      )}

      <span className="sr-only">{category.name}</span>
    </Link>
  );
}
