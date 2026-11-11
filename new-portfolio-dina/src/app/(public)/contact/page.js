import CloudImage from "@/components/CloudImage";
import EmailLink from "@/components/public/EmailLink";
import PhoneLink from "@/components/public/PhoneLink";
import { getSettings } from "@/lib/public-data";

const POSTERS = [
  {
    url: "https://res.cloudinary.com/snb0nqnu/image/upload/v1791642079/v2.png",
    publicId: "v2",
    alt: "Poster 1",
    width: 1080,
    height: 1350,
    blurDataURL:
      "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQIAOwA7AAD/2wBDABsSFBcUERsXFhceHBsgKEIrKCUlKFE6PTBCYFVlZF9VXVtqeJmBanGQc1tdhbWGkJ6jq62rZ4C8ybqmx5moq6T/2wBDARweHigjKE4rK06kbl1upKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKT/wAARCAAoACADASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAECAwX/xAAXEAEBAQEAAAAAAAAAAAAAAAAAAREC/8QAGAEBAQADAAAAAAAAAAAAAAAAAQIAAwT/xAAWEQEBAQAAAAAAAAAAAAAAAAAAARH/2gAMAwEAAhEDEQA/AOXpVMptbv0qixpU2FFTzVxnFxlEqyw4AWMXAFJioAAt/9k=",
  },
  {
    url: "https://res.cloudinary.com/snb0nqnu/image/upload/v1791642039/Kindness.png",
    publicId: "Kindness",
    alt: "Poster 2",
    width: 1080,
    height: 1350,
    blurDataURL:
      "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQIAOwA7AAD/2wBDABsSFBcUERsXFhceHBsgKEIrKCUlKFE6PTBCYFVlZF9VXVtqeJmBanGQc1tdhbWGkJ6jq62rZ4C8ybqmx5moq6T/2wBDARweHigjKE4rK06kbl1upKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKT/wAARCAAoACADASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAAAgEA/8QAFhABAQEAAAAAAAAAAAAAAAAAAAER/8QAGAEBAAMBAAAAAAAAAAAAAAAAAAECBAX/xAAWEQEBAQAAAAAAAAAAAAAAAAAAARH/2gAMAwEAAhEDEQA/AFIWNCkYNdS0cSw8GmkqwoELUVFWjV0aQiSrrMss2pazA//Z",
  },
  {
    url: "https://res.cloudinary.com/snb0nqnu/image/upload/v1791642065/SEv.png",
    publicId: "SEv",
    alt: "Poster 3",
    width: 1080,
    height: 1350,
    blurDataURL:
      "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQIAOwA7AAD/2wBDABsSFBcUERsXFhceHBsgKEIrKCUlKFE6PTBCYFVlZF9VXVtqeJmBanGQc1tdhbWGkJ6jq62rZ4C8ybqmx5moq6T/2wBDARweHigjKE4rK06kbl1upKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKT/wAARCAAoACADASIAAhEBAxEB/8QAGAAAAwEBAAAAAAAAAAAAAAAAAAECAwT/xAAYEAEBAQEBAAAAAAAAAAAAAAAAAQIREv/EABcBAQEBAQAAAAAAAAAAAAAAAAABAgP/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwDqtL0Wqi1ybaejlYyqlAaZ1ppFioUXlMioCrE8AQHFSAA//9k=",
  },
  {
    url: "https://res.cloudinary.com/snb0nqnu/image/upload/v1791642368/cumbia.jpg",
    publicId: "cumbia",
    alt: "Poster 4",
    width: 1024,
    height: 1280,
    blurDataURL:
      "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAlgCWAAD/2wBDABsSFBcUERsXFhceHBsgKEIrKCUlKFE6PTBCYFVlZF9VXVtqeJmBanGQc1tdhbWGkJ6jq62rZ4C8ybqmx5moq6T/2wBDARweHigjKE4rK06kbl1upKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKSkpKT/wAARCAAoACADASIAAhEBAxEB/8QAGQAAAwEBAQAAAAAAAAAAAAAAAAIDAQQF/8QAGBABAQEBAQAAAAAAAAAAAAAAAAECERL/xAAYAQEAAwEAAAAAAAAAAAAAAAABAAIEA//EABYRAQEBAAAAAAAAAAAAAAAAAAARAf/aAAwDAQACEQMRAD8A8+xPWVi2N7NXPcksdGonqE5q80LUppvoCGpKOs6akTmm+gFHQeh0Ao//2Q==",
  },
];

const link =
  "text-3xl font-light leading-snug tracking-tight text-gray-900 underline-offset-8 transition-colors hover:text-gray-500 hover:underline sm:text-5xl";

function splitPhone(phone) {
  const value = phone.trim();
  const match = value.match(/^(\+\d+)\s+(.*)$/);

  if (match) {
    return { prefix: match[1], rest: match[2] };
  }

  const midpoint = Math.ceil(value.length / 2);
  return { prefix: value.slice(0, midpoint), rest: value.slice(midpoint) };
}

export default async function ContactPage() {
  const settings = await getSettings();

  if (!settings) {
    throw new Error("Site settings are missing. Run `npm run db:seed`.");
  }

  const contact = settings.contact;
  const phone = contact.phone ? splitPhone(contact.phone) : null;
  const [user, ...domainParts] = contact.email.split("@");
  const domain = domainParts.join("@");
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

          {phone && (
            <p className="col-span-12 sm:col-span-7 sm:col-start-7">
              <PhoneLink
                prefix={phone.prefix}
                rest={phone.rest}
                className={link}
              />
            </p>
          )}

          <p className="col-span-12 break-words sm:col-span-10 sm:col-start-4">
            <EmailLink user={user} domain={domain} className={link} />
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
        {POSTERS.map((poster) => (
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
