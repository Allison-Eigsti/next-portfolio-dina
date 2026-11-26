import CloudImage from "@/components/CloudImage";
import JsonLd from "@/components/public/JsonLd";
import { getSettings } from "@/lib/public-data";
import {
  absoluteUrl,
  buildPageMetadata,
  getOgImage,
  getPortraitOgImage,
  truncateDescription,
} from "@/lib/seo";

const label =
  "text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-400";

export async function generateMetadata() {
  const settings = await getSettings();
  const siteTitle = settings?.siteTitle || "Portfolio";
  const bio = settings?.about?.bio || "";

  return buildPageMetadata({
    title: "About",
    description: truncateDescription(`About ${siteTitle}. ${bio}`),
    path: "/about",
    siteTitle,
    image: getPortraitOgImage(settings?.about?.portrait),
  });
}

export default async function AboutPage() {
  const settings = await getSettings();

  if (!settings) {
    throw new Error("Site settings are missing. Run `npm run db:seed`.");
  }

  const about = settings.about;
  const portrait = about.portrait;
  const siteTitle = settings.siteTitle || "Portfolio";
  const sameAs = [
    settings.socialLinks?.linkedin,
    settings.socialLinks?.behance,
  ].filter(Boolean);
  const ogImage = getOgImage(portrait);

  const personJsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteTitle,
    url: absoluteUrl("/about"),
    ...(ogImage ? { image: ogImage.url } : {}),
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };

  return (
    <div className="mx-auto w-full px-8 py-16 xl:max-w-7xl 2xl:max-w-[96rem]">
      <JsonLd data={personJsonLd} />

      <h1 className="sr-only">About</h1>

      <div className="grid grid-cols-12 gap-x-6 gap-y-14 sm:gap-y-0">
        <p className="col-span-12 whitespace-pre-line text-3xl font-light leading-snug tracking-tight text-gray-900 sm:col-span-9 sm:text-5xl">
          {about.bio}
        </p>

        {portrait && (
          <div className="col-span-7 col-start-6 sm:col-span-4 sm:col-start-8 sm:row-start-2 sm:mt-10">
            <div className="aspect-square overflow-hidden bg-gray-100">
              <CloudImage
                image={portrait}
                alt={portrait.alt || "Portrait of the designer"}
                sizes="(min-width: 1536px) 475px, (min-width: 1280px) 389px, (min-width: 640px) calc(33.33vw - 37px), calc(58.33vw - 47px)"
                aspect={1}
                crop="fill"
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        )}

        <section className="col-span-5 col-start-2 sm:col-span-3 sm:col-start-2 sm:row-start-2 sm:mt-28">
          <h2 className={label}>Languages</h2>
          <ul className="mt-4 space-y-1">
            {about.languages.map((language) => (
              <li key={language} className="text-sm text-gray-900">
                {language}
              </li>
            ))}
          </ul>
        </section>

        <section className="col-span-5 col-start-8 sm:col-span-2 sm:col-start-5 sm:row-start-2 sm:mt-56">
          <h2 className={label}>Software</h2>
          <ul className="mt-4 space-y-1">
            {about.software.map((software) => (
              <li key={software} className="text-sm text-gray-900">
                {software}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
