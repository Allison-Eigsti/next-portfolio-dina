function toPlainId(value) {
  return value == null ? null : String(value);
}

function toIsoString(value) {
  if (!value) return null;

  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

function splitPhone(phone) {
  const value = (phone ?? "").trim();
  if (!value) return null;

  const match = value.match(/^(\+\d+\s+)(.*)$/);
  if (match) return { prefix: match[1], rest: match[2] };

  const midpoint = Math.ceil(value.length / 2);
  return { prefix: value.slice(0, midpoint), rest: value.slice(midpoint) };
}

export function serializeImage(image) {
  if (!image?.url || !image?.publicId) return null;

  return {
    _id: toPlainId(image._id),
    url: image.url,
    publicId: image.publicId,
    alt: image.alt ?? "",
    width: image.width ?? null,
    height: image.height ?? null,
    blurDataURL: image.blurDataURL ?? null,
  };
}

export function serializeCategory(category) {
  if (!category) return null;

  return {
    _id: toPlainId(category._id),
    name: category.name,
    slug: category.slug,
    description: category.description ?? "",
    thumbnail: serializeImage(category.thumbnail),
    displayOrder: category.displayOrder ?? 0,
    seoTitle: category.seoTitle ?? null,
    seoDescription: category.seoDescription ?? null,
    createdAt: toIsoString(category.createdAt),
    updatedAt: toIsoString(category.updatedAt),
  };
}

export function serializeProject(project) {
  if (!project) return null;

  return {
    _id: toPlainId(project._id),
    title: project.title,
    slug: project.slug,
    category: toPlainId(project.category),
    client: project.client ?? "",
    agency: project.agency ?? "",
    year: project.year ?? null,
    projectBriefing: project.projectBriefing ?? "",
    software: project.software ?? [],
    tags: project.tags ?? [],
    thumbnail: serializeImage(project.thumbnail),
    images: (project.images ?? []).map(serializeImage).filter(Boolean),
    displayOrder: project.displayOrder ?? 0,
    published: project.published === true,
    seoTitle: project.seoTitle ?? null,
    seoDescription: project.seoDescription ?? null,
    createdAt: toIsoString(project.createdAt),
    updatedAt: toIsoString(project.updatedAt),
  };
}

export function serializeSettings(settings) {
  if (!settings) return null;

  const [emailUser = "", ...emailRest] = (settings.contact?.email ?? "").split("@");
  const phone = splitPhone(settings.contact?.phone);


  return {
    siteTitle: settings.siteTitle,
    siteDescription: settings.siteDescription ?? "",
    about: {
      bio: settings.about?.bio ?? "",
      portrait: serializeImage(settings.about?.portrait),
      software: settings.about?.software ?? [],
      languages: settings.about?.languages ?? [],
      cvUrl: settings.about?.cvUrl ?? null,
    },
    contact: {
      emailUser,
      emailDomain: emailRest.join("@"),
      phonePrefix: phone?.prefix ?? "",
      phoneRest: phone?.rest ?? "",      
      availableForWork: settings.contact?.availableForWork === true,
      location: settings.contact?.location ?? "",
    },
    socialLinks: {
      linkedin: settings.socialLinks?.linkedin ?? null,
      behance: settings.socialLinks?.behance ?? null,
    },
  };
}
