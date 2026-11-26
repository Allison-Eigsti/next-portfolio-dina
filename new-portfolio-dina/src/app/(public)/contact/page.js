import CloudImage from "@/components/CloudImage";
import EmailLink from "@/components/public/EmailLink";
import PhoneLink from "@/components/public/PhoneLink";
import { getSettings } from "@/lib/public-data";
import { CONTACT_POSTERS } from "@/lib/contact-posters";
import {
  buildPageMetadata,
  getOgImage,
  truncateDescription,
} from "@/lib/seo";

const link =
  "text-3xl font-light leading-snug tracking-tight text-gray-900 underline-offset-8 transition-colors hover:text-gray-500 hover:underline sm:text-5xl";

export async function generateMetadata() {
  const settings = await getSettings();
  const siteTitle = settings?.siteTitle || "Portfolio";
  const bio = settings?.about?.bio || "";

  return buildPageMetadata({
    title: "Contact",
    description: truncateDescription(`Contact ${siteTitle}. ${bio}`),
    path: "/contact",
    siteTitle,
    image: getOgImage(settings?.about?.portrait),
  });
}

export default async function ContactPage() {
  const settings = await getSettings();

  if (!settings) {
    throw new Error("Site settings are missing. Run `npm run db:seed`.");
  }


  const contact = settings.contact;
  const behance = settings.socialLinks.behance;
  const linkedin = settings.socialLinks.linkedin;

  return (
    <div className="mx-auto flex w-full flex-1 flex-col px-8 pb-8 pt-16 xl:max-w-7xl 2xl:max-w-[96rem]">
      <h1 className="sr-only">Contact</h1>

      <div className="flex flex-1 items-center">
        <div className="grid w-full grid-cols-12 gap-x-6 gap-y-10 sm:gap-y-14">
          {contact.location && (
            <p className="col-span-12 text-3xl font-light leading-snug tracking-tight text-gray-900 sm:col-span-8 sm:text-5xl">
              {contact.location}
            </p>
          )}

        {contact.phonePrefix && (
          <p className="col-span-12 sm:col-span-7 sm:col-start-7">
            <PhoneLink
              prefix={contact.phonePrefix}
              rest={contact.phoneRest}
              className={link}
            />
          </p>
        )}

          <p className="col-span-12 break-words sm:col-span-10 sm:col-start-4">
            <EmailLink user={contact.emailUser} domain={contact.emailDomain} className={link} />          
          </p>

          {(behance || linkedin) && (
            <ul className="col-span-12 flex flex-wrap gap-x-10 sm:col-span-6 sm:col-start-9">
              {behance && (
                <li>
                  <a
                    href={behance}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={link}
                  >
                    Behance
                  </a>
                </li>
              )}

              {linkedin && (
                <li>
                  <a
                    href={linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={link}
                  >
                    LinkedIn
                  </a>
                </li>
              )}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-12 flex justify-center gap-4 md:justify-start">
        {CONTACT_POSTERS.map((poster) => (
          <CloudImage
            key={poster.publicId}
            image={poster}
            alt={poster.alt}
            sizes="(min-width: 768px) 20vh, calc(25vw - 28px)"
            loading="lazy"
            className="h-auto max-h-[20svh] w-auto max-w-[calc((100%-3rem)/4)]"
          />
        ))}
      </div>
    </div>
  );
}
