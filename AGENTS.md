# Task: Migrate my portfolio from Express/React to a fullstack Next.js app

## Context
The Next.js app lives at the repo root. The old Express/React code is in `legacy/backend` and `legacy/frontend` for reference only. Do not modify it, install its dependencies, or import from it. Copy and adapt code into the new structure. Deploy target is Vercel, database is MongoDB Atlas via Mongoose, and images are hosted on Cloudinary.

Detect the Next.js version and whether the project is JavaScript or TypeScript, and follow those conventions. Keep the existing UI language and styling unless I say otherwise.

First, inspect the repo: detect the Next.js version, whether it's JavaScript or TypeScript, and where the scaffold lives. Follow those conventions. Keep the existing UI language and styling unless I say otherwise.

## What the app is
A graphic design portfolio.
- **Public site:** home page with category thumbnails -> category page listing projects -> project detail page with all images. Also About and Contact pages in the main nav.
- **Private admin dashboard:** the designer logs in and can create, update, and delete projects, categories, and site settings.

## How to work (important)
1. **Do not start coding yet.** First read the old code and write a migration plan (as `MIGRATION_PLAN.md`) covering routes, data flow, auth, and anything that doesn't map cleanly to Next.js/Vercel. Stop and wait for my approval.
2. After approval, migrate **in layers, one at a time**, and stop after each layer so I can review and commit:
   1. DB connection and models
   2. Cloudinary image component and helpers
   3. Public pages (home, category, project, about, contact)
   4. SEO (metadata, sitemap, robots, JSON-LD)
   5. Auth and admin layout
   6. Admin CRUD for categories, projects, settings
   7. Drag-and-drop reordering
   8. Direct-to-Cloudinary uploads
   9. Revalidation wiring
3. Keep diffs small and reviewable. Don't rewrite working business logic unnecessarily, only adapt it.
4. If something is ambiguous or a decision has trade-offs, ask me rather than guessing.

## Architecture requirements

**Rendering**
- Use the App Router with route groups: `app/(public)/...` and `app/(admin)/admin/...`, each with its own layout. The public site must not ship admin JavaScript.
- Public pages: Server Components, statically generated (`generateStaticParams` for all published categories and projects), updated via **on-demand revalidation** (`revalidatePath` / `revalidateTag`). Tag fetches such as `projects`, `category:{slug}`, and `settings`.
- Admin: dynamic, never cached, `noindex`, client components only where needed (drag-and-drop, forms).
- Check the caching docs for the installed Next.js version before implementing revalidation, since APIs have changed between versions.
Client components ("use client") only for: mobile nav toggle, lightbox, `EmailLink`, interactive animations, and admin interactivity.

**URLs (slug-based)**
```
/                                   home
/work/[categorySlug]                category
/work/[categorySlug]/[projectSlug]  project detail
/about
/contact
```
Call `notFound()` for missing or unpublished slugs. Generate slugs on the server from titles. Don't change a slug silently on title edit, and keep redirects if a slug ever changes.

**Data layer**
- Public pages query MongoDB directly in Server Components via small functions (e.g. `getCategoryWithProjects(slug)`), not through my own API routes.
- Admin mutations use Server Actions or Route Handlers.
- **Cache the Mongoose connection on `globalThis`** to avoid exhausting connections in serverless.
- Use `.lean()` and convert `_id` and dates to plain strings before passing data to client components.
- Environment variables: only prefix with `NEXT_PUBLIC_` what the browser needs. Document all required env vars in `.env.example`.

## Model changes
Keep the existing models, with these changes:

**imageSchema**: add `width` (Number, required), `height` (Number, required), and `blurDataURL` (String, optional). Keep `_id` on image subdocuments, since the UI uses it as the drag key.

**Project**
- `images` array order **is** the display order within a project.
- `displayOrder` is scoped per category, sorted ascending. New projects get `displayOrder = (lowest in that category) - 1` so they appear at the top by default. When a project changes category, recompute it for the new category.
- Add index `{ category: 1, displayOrder: 1 }`.
- Optional `seoTitle` and `seoDescription`, falling back to title and description.
- The `year` max validation should use a `validate` function so it isn't frozen at server start.

**Category**: same `displayOrder` pattern for home page thumbnail order, plus optional `seoTitle` and `seoDescription`.

**SiteSettings** (singleton, one document only)
- Fields: `siteTitle` (required), `about.bio` (required, any length, no maxlength), `about.portrait` (imageSchema), `about.software`, `about.languages`, `contact.email` (required), `contact.phone`, `contact.location`, and `socialLinks`.
- Add a `key: { type: String, default: "main", unique: true, immutable: true }` field to enforce a single document. Read with `findOne({ key: "main" })` and save with `findOneAndUpdate` with `upsert`. Seed it once.
- Validate that social links start with `https://`.
- Default meta descriptions are derived from the first ~155 characters of `about.bio`, not stored separately.
- Use `mongoose.models.X || mongoose.model("X", schema)` on **every** model to avoid `OverwriteModelError` during hot reload.
- Tag settings fetches with `settings` and revalidate that tag on save.
- Preserve line breaks in `about.bio` when rendering (e.g. `white-space: pre-line`).

## Reordering
- **Images within a project:** drag-and-drop with `@dnd-kit/sortable`, showing small Cloudinary thumbnail previews (e.g. `w_200,h_200,c_fill`). The client sends an ordered list of image `_id`s. The server rebuilds the array from the DB, **validates** that the ids match the current images exactly (return 409 otherwise, to avoid dropping images if the UI is stale), then saves.
- **Projects within a category:** admin screen lists **all** projects in the category (including unpublished) with drag-and-drop. On save, renumber `displayOrder` to `0..n-1` with a single `bulkWrite`, filtering by both `_id` and `category`. The public query filters `published: true` and sorts by `displayOrder` ascending.
- Both reorder actions must call revalidation for the affected category and project pages.

## Images and performance
Images are high quality, and loading speed matters a lot.
- Use `next/image` with a **custom Cloudinary loader** (or `next-cloudinary`) so Cloudinary does the transformations, **not** Vercel's optimizer. Request `f_auto,q_auto` (consider `q_auto:good` on project detail).
- Always pass `width` and `height` from the stored data to prevent layout shift.
- Write accurate `sizes` attributes per layout (e.g. `(min-width: 1024px) 33vw, 100vw` for a 3-column grid).
- Use `priority` only on above-the-fold images (first row of thumbnails, or a project's first image). Lazy-load everything else.
- Use `blurDataURL` placeholders. Generate them at upload time.
- Lightbox: load the larger version only when opened.
- Use `next/font` for fonts.

## Uploads
Vercel functions have a ~4.5 MB request body limit, so **do not upload images through Next.js API routes**. Implement:
1. A Route Handler that returns a signed Cloudinary upload signature (admin-only).
2. The browser uploads directly to Cloudinary, with progress shown.
3. Save only `url`, `publicId`, `width`, `height` (and blur data) to MongoDB.
4. On image or project deletion, delete from Cloudinary server-side using `publicId`.

## SEO
- `generateMetadata` on every public page with unique title, description, and canonical URL.
- Open Graph and Twitter images from the thumbnail (Cloudinary crop at 1200x630).
- `app/sitemap.ts` and `app/robots.ts` built from published content. Admin is `noindex` and disallowed.
- JSON-LD: `Person` on About, `CreativeWork` or `ImageObject` on project pages.
- One `<h1>` per page. Project pages must render title, briefing, client, agency, year, and software as real HTML text.
- Alt text is editable per image in the admin.

## Public email protection
The designer wants her email publicly visible on the Contact page instead of using a contact form. It must not appear as plain text in the HTML, props, or metadata, because scrapers fetch HTML and regex for `@`.

- Store the full email in `SiteSettings.contact.email` as usual.
- In the **server component**, split it with `email.split("@")` and pass `user` and `domain` to the client component as **separate props**. Never pass the full address as a single string. Next.js serializes props into the page payload, so a full address would leak there.
- Create a small client component `EmailLink` (`"use client"`) that assembles the address in `useEffect` after mount and renders a normal `mailto:` link. Before hydration, render a fallback like "Email available when JavaScript is enabled".
- Never include the email in `generateMetadata`, JSON-LD, the sitemap, Open Graph tags, `robots`, or any server-rendered text.
- Apply the same technique to the phone number if it is shown publicly.
- Keep the component accessible: a real `<a href="mailto:...">`, readable by screen readers after hydration.

Reference implementation:

```jsx
"use client";
import { useEffect, useState } from "react";

export default function EmailLink({ user, domain }) {
  const [email, setEmail] = useState(null);

  useEffect(() => {
    setEmail(`${user}@${domain}`);
  }, [user, domain]);

  if (!email) return <span>Email available when JavaScript is enabled</span>;
  return <a href={`mailto:${email}`}>{email}</a>;
}
```

## Auth and admin
Port the existing login and session logic, adapting to Next.js (middleware or route-level checks, secure httpOnly cookies). Protect **every** admin Route Handler and Server Action server-side, not just the UI. Tell me before changing the auth approach.

## Other
- There is **no contact form**. The Contact page is static and shows the public email via the `EmailLink` component (see "Public email protection"), plus any phone, location, and social links from settings.
- Anything that doesn't fit serverless (WebSockets, cron, long-running jobs): flag it in the plan.
- Mobile-first layouts, tested at narrow widths.
- Don't touch `main`. Work on the current branch only. Don't commit unless I ask.