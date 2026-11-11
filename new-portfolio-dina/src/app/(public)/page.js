import ProjectThumbnail from "@/components/public/ProjectThumbnail";
import { getPublishedCategories } from "@/lib/public-data";

// Static, deterministic vertical offsets keep the composition intentional
// without shuffling on every request. Mobile keeps a simple two-column grid.
const TILE_OFFSETS = [0, 56, -40, 72, -24, 48];

export default async function HomePage() {
  const categories = await getPublishedCategories();

  return (
    <section className="mx-auto flex w-full flex-1 flex-col px-8 pb-8 xl:max-w-7xl 2xl:max-w-[96rem]">
      <div className="flex flex-1 items-center">
        <div className="flex w-full flex-wrap items-center gap-8 py-16 sm:flex-nowrap">
          {categories.map((category, index) => (
            <div
              key={category._id}
              className="w-[45%] sm:w-auto sm:min-w-0 sm:flex-1 sm:[transform:translateY(var(--y))]"
              style={{
                "--y": `${TILE_OFFSETS[index % TILE_OFFSETS.length]}px`,
              }}
            >
              <ProjectThumbnail category={category} preload={index === 0} />
            </div>
          ))}
        </div>
      </div>

      <h1 className="text-[6vw] font-black leading-[1.05] tracking-wide text-gray-300">
        HELLO, I&apos;M
        <br />
        <span className="font-black text-gray-900">DINA ABOUELELLA</span>
      </h1>
    </section>
  );
}
