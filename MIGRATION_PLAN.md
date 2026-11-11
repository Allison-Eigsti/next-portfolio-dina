# Migration Plan: Express/React → Next.js

## Status

Layers 1 to 3 are complete on `nextjs-migration` and awaiting review. Each
layer stops for review before the next one starts.

- [x] Layer 1: DB connection and models
- [x] Layer 2: Cloudinary image component and helpers
- [x] Layer 3: Public pages (home, category, project, about, contact)
- [ ] Layer 4: SEO (metadata, sitemap, robots, JSON-LD)
- [ ] Layer 5: Auth and admin layout
- [ ] Layer 6: Admin CRUD for categories, projects, and settings
- [ ] Layer 7: Drag-and-drop reordering
- [ ] Layer 8: Direct-to-Cloudinary uploads
- [ ] Layer 9: Revalidation wiring

### Layer 1 result

- `portfolioDina` was copied into `portfolioDinaNext_dev` (4 categories, 7
  projects, 4 users, 1 settings document).
- All 20 images received `width`/`height`; the settings singleton received
  `key: "main"`.
- Stale `category.displayOrder`, `project.layout`, and `about.cvUrl` fields were
  removed from the dev copy.
- Indexes were created, including `{ category: 1, displayOrder: 1 }` and the
  unique `sitesettings.key` index.
- `npm run lint`, `npm run build`, and `npm run db:check` pass.

### Layer 2 result

- Added `src/lib/cloudinary-url.js` (client-safe URL builder),
  `src/lib/cloudinary-blur.js` (server-only blur data URL generator), and
  `src/lib/cloudinary.js` (server SDK config, delete helper, signature helper).
- Added `src/components/CloudImage.js`: a small client wrapper around
  `next/image` with a per-image Cloudinary loader. It passes stored
  `width`/`height`, requests `f_auto,q_auto`, uses `c_limit` by default or
  `c_fill` when an `aspect` is supplied, and preserves the stored Cloudinary
  version so replaced assets do not serve stale CDN entries.
- Added `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=snb0nqnu` to `.env.local`; documented
  it and `CLOUDINARY_URL` in `.env.example`.
- Backfilled `blurDataURL` for all 20 existing images plus the About portrait
  (21 total) with `scripts/db-images.mjs`.
- Added the legacy About portrait to `SiteSettings.about.portrait`
  (`test2`, 1638×1402).
- Added `scripts/check-cloudinary.mjs`; it verifies configuration, URL shapes,
  real Cloudinary transforms, blur data URL generation, and upload signature
  generation.
- `npm run lint`, `npm run build`, `npm run db:check`, `npm run db:images`, and
  `npm run cloudinary:check` pass.

### Layer 3 result

- Added the public route group `src/app/(public)/` with its own layout:
  - `/` home with one tile per category that has published projects.
  - `/work/[categorySlug]` category listing, published projects only.
  - `/work/[categorySlug]/[projectSlug]` project detail with a lightbox.
  - `/about`, `/contact`, and public 404 pages.
- Added the data layer `src/lib/public-data.js`. Every accessor uses
  `"use cache"` with `cacheLife("max")` and tags (`categories`, `projects`,
  `category:{slug}`, `settings`), so layer 9 only has to wire `revalidateTag`.
- Added `src/lib/serialize.js`; ids, dates, and images are converted to plain
  values before they reach client components.
- `Category.displayOrder` was added (required, default `0`, index
  `{ displayOrder: 1, createdAt: 1 }`). Existing categories were backfilled
  `1..n` in creation order by `scripts/db-migrate.mjs`.
- `Project.published` was backfilled to `true` for the 7 imported projects with
  the one-time `scripts/db-publish-existing.mjs` helper. It must not be run
  again after launch, or it republishes drafts.
- `SiteSettings.about.cvUrl` was restored as an optional field for data
  compatibility. Nothing renders it yet; the value was already dropped from the
  dev copy in layer 1.
- Public UI strings are English: `WORK`, `ABOUT`, `CONTACT`, `HELLO, I'M`,
  `Software`, `Languages`, 404 and error copy.
- The email and the phone number are no longer rendered by the server. The
  server splits them and passes `user`/`domain` and `prefix`/`rest` to the
  `EmailLink` and `PhoneLink` client components, which assemble the value only
  after hydration.
- Added a minimal accessible lightbox (`ProjectGallery`): click or keyboard to
  open, `Escape` to close, arrow keys to move between images, focus is moved to
  the close button and restored to the trigger, and background scrolling is
  locked while it is open.
- Added a footer with the site name, social links, and `© 2026`.
- The home page uses static, deterministic vertical offsets
  (`0, 56, -40, 72, -24, 48`) instead of the legacy random shuffle.
- The legacy theme (`globals.css`), the Inter font through `next/font`, and the
  public components (`Navbar`, `FlickerLink`, `ProjectThumbnail`,
  `ProjectCard`) were ported from the legacy frontend.
- `npm run lint`, `npm run build`, `npm run db:check`, `npm run db:images`, and
  `npm run cloudinary:check` pass. The build prerenders every published
  category and project.

## 1. Current state

- The Next.js app lives in `new-portfolio-dina/`. It is **Next.js 16.4.6**, **JavaScript** (no TypeScript), App Router, Tailwind CSS 4, with `cacheComponents` and `partialPrefetching` enabled.
- The legacy Express/React app is in `legacy/backend` and `legacy/frontend`. It is reference-only and must not be modified, installed, or imported.
- MongoDB Atlas holds the legacy database `portfolioDina`:
  - 4 categories, 7 projects, 1 settings document, 4 admin users.
  - 9 project images + 7 project thumbnails + 4 category thumbnails.
  - All 20 image subdocuments are missing `width` and `height`.
  - The settings document is missing the singleton `key`.
  - Project `displayOrder` is `1..n` per category; category `displayOrder` is stale (`2..5`).
  - There is no `{ category: 1, displayOrder: 1 }` index.
- Local `MONGO_URI` points at `portfolioDinaNext_dev`, copied from the legacy database and migrated in layers 1–2 (dimensions, singleton key, indexes, blur placeholders, About portrait).

## 2. Decisions

- Keep the Next.js scaffold at `new-portfolio-dina/`; set the Vercel project root directory accordingly.
- Copy `portfolioDina` into `portfolioDinaNext_dev` once, then run migrations against the sandbox. Never develop against the legacy production database.
- Backfill image dimensions in layer 1 so `width`/`height` can stay required.
- Categories have a `displayOrder` (home page thumbnail order) and sort by
  `displayOrder` ascending, then `createdAt`. The designer reorders them with a
  drag-and-drop screen in the admin layer.
- Projects keep `displayOrder`, scoped per category.
- `published` is the soft-delete flag: unpublished projects stay in the admin
  and disappear from the public site. The 7 imported projects were published
  during the layer 3 cutover.
- A category with no published projects is hidden from the home page and
  returns 404.
- The home page keeps a stable order and static vertical offsets. It no longer
  shuffles on every visit.
- Remove the project `layout` field. Project detail renders images in a single column.
- Keep `about.cvUrl` in `SiteSettings` as an optional, currently unused field.
- Keep `siteDescription` as an optional SEO override. If empty/absent, derive the default meta description from the first ~155 characters of `about.bio`.
- Keep `contact.availableForWork` as an optional boolean even though no public UI uses it yet.
- Keep the legacy visual styling, but the public UI strings are English.
- `EmailLink` and `PhoneLink` ship in layer 3. Layer 4 only has to keep the
  email and phone out of metadata, JSON-LD, the sitemap, and Open Graph tags.
- Public data reads are cached in layer 3 with `"use cache"`, `cacheLife("max")`,
  and the `categories`, `projects`, `category:{slug}`, and `settings` tags.
  Layer 9 wires `revalidateTag`/`revalidatePath` after admin mutations.
- Slugs are generated server-side. Do not silently change a slug on title edit; add a redirect if a slug ever changes.

## 3. Target structure

```text
new-portfolio-dina/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── layout.js
│   │   │   ├── page.js
│   │   │   ├── not-found.js
│   │   │   ├── work/[categorySlug]/page.js
│   │   │   ├── work/[categorySlug]/[projectSlug]/page.js
│   │   │   ├── about/page.js
│   │   │   └── contact/page.js
│   │   ├── (admin)/
│   │   │   └── admin/
│   │   │       ├── layout.js
│   │   │       ├── page.js
│   │   │       ├── login/page.js
│   │   │       ├── categories/...
│   │   │       ├── projects/...
│   │   │       └── settings/page.js
│   │   ├── api/
│   │   │   ├── auth/login/route.js
│   │   │   └── admin/upload-signature/route.js
│   │   ├── sitemap.js
│   │   ├── robots.js
│   │   ├── layout.js
│   │   └── globals.css
│   ├── components/
│   │   ├── CloudImage.js
│   │   ├── public/
│   │   └── admin/
│   ├── lib/
│   │   ├── db.js
│   │   ├── auth.js
│   │   ├── cloudinary.js
│   │   ├── cloudinary-url.js
│   │   ├── cloudinary-blur.js
│   │   ├── public-data.js
│   │   ├── serialize.js
│   │   ├── use-hydrated.js
│   │   └── revalidate.js
│   └── models/
│       ├── schemas/imageSchema.js
│       ├── Category.js
│       ├── Project.js
│       ├── SiteSettings.js
│       └── User.js
└── scripts/
    ├── copy-legacy-data.mjs
    ├── db-migrate.mjs
    ├── db-seed.mjs
    ├── db-publish-existing.mjs
    ├── db-images.mjs
    ├── db-check.mjs
    └── check-cloudinary.mjs
```

Client components (`"use client"`) are limited to the mobile nav toggle, the
flicker navigation links, the lightbox, `EmailLink`, `PhoneLink`, interactive
animations, and admin interactivity (forms and drag-and-drop).

## 4. Routes

### Public

| URL | Purpose | Rendering |
| --- | --- | --- |
| `/` | Category thumbnail tiles | Static, revalidated by `projects`/`categories` tags |
| `/work/[categorySlug]` | Published projects in a category | Static per category, revalidated by `category:{slug}` |
| `/work/[categorySlug]/[projectSlug]` | Project detail | Static per project, revalidated by `category:{slug}` and `projects` |
| `/about` | Bio, portrait, software, languages | Static, revalidated by `settings` |
| `/contact` | Email, phone, location, social links | Static, revalidated by `settings` |

- `notFound()` for missing or unpublished categories/projects.
- One `<h1>` per page.
- Project pages render title, briefing, client, agency, year, and software as real HTML text.
- Public pages never include admin JavaScript.

### Admin

| URL | Purpose |
| --- | --- |
| `/admin/login` | Login form |
| `/admin` | Dashboard |
| `/admin/categories` | List, create, edit, delete |
| `/admin/categories/[id]` | Category detail/edit |
| `/admin/projects` | List, create, edit, delete |
| `/admin/projects/[id]` | Project detail/edit, image reordering |
| `/admin/settings` | Site settings singleton |

- Admin routes are dynamic, never cached, and `noindex`.
- Every admin Route Handler and Server Action re-checks the session server-side, not just the layout/UI.

## 5. Data flow

- Public pages query MongoDB directly in Server Components through small functions in the data layer, not through custom API routes.
- Data layer functions live in `src/lib/public-data.js`:
  `getPublishedCategories()`, `getCategoryWithProjects(slug)`,
  `getProject(categorySlug, projectSlug)`, `getPublishedProjectParams()`, and
  `getSettings()`.
- All accessors call `await connectDB()` first. `bufferCommands` is disabled, so queries before a connection fail loudly.
- Use `.lean()` and convert `_id`, references, and dates to plain strings before passing data to client components (`src/lib/serialize.js`).
- Admin mutations use Server Actions where possible, or Route Handlers for uploads/auth.
- Cache tags:
  - `projects`
  - `categories`
  - `category:{slug}`
  - `settings`
- Home/category queries filter `published: true` and sort projects by `displayOrder` ascending. Categories sort by `displayOrder` ascending, then `createdAt`.

## 6. Models

### `imageSchema`

- `url`, `publicId`, `alt`
- `width` and `height`: required numbers, `min: 1`
- `blurDataURL`: optional string
- `_id` stays enabled because the admin UI uses it as the drag-and-drop key.

### `Category`

- `name` (unique), `slug` (unique), `description`, `thumbnail`
- `seoTitle`, `seoDescription` (optional)
- `displayOrder`: required, default `0`. Controls the home page thumbnail order.
- Index: `{ displayOrder: 1, createdAt: 1 }`.
- Model guard: `mongoose.models.Category || mongoose.model("Category", schema)`.

### `Project`

- `title` (unique), `slug` (unique), `category`, `client`, `agency`, `year`, `projectBriefing`, `software`, `tags`, `thumbnail`, `images`
- `year` validation runs at validation time: `1900 <= year <= currentYear + 1`.
- `displayOrder`: required, default `0`, scoped per category. New projects get `(lowest in category) - 1`.
- `published`: required, default `false`.
- `createdBy`: required reference to `User`.
- `seoTitle`, `seoDescription` (optional).
- Images array order is the display order within the project.
- Index: `{ category: 1, displayOrder: 1 }`.
- No `layout` field.
- Model guard.

### `SiteSettings`

- Singleton with `key: { default: "main", unique: true, immutable: true }`.
- Read with `findOne({ key: "main" })`; save with `findOneAndUpdate` + `upsert`.
- `siteTitle` required.
- `siteDescription` optional SEO override, max 160 characters.
- `about.bio` required, any length, no maxlength. Preserve line breaks in the UI with `white-space: pre-line`.
- `about.portrait`, `about.software`, `about.languages`.
- `about.cvUrl`: optional, kept from the legacy schema, not rendered yet.
- `contact.email` required, lowercase; `contact.phone`, `contact.location`, `contact.availableForWork`.
- `socialLinks.linkedin` and `socialLinks.behance`, both must start with `https://` when set.
- Explicit `sitesettings` collection name.
- Model guard.

### `User`

- `name`, `email` (unique, lowercase), `password`, `role: ["admin"]`.
- Model guard.
- Passwords are hashed with bcrypt in the auth layer.

## 7. Auth

- Port the legacy login logic, but adapt it to Next.js:
  - Verify email/password with bcrypt.
  - Issue a short-lived JWT or signed session token.
  - Store it in a secure `httpOnly` cookie (`secure` in production, `sameSite: "lax"`).
  - Expire the session after 7 days, matching the legacy behavior.
- Protect every admin Route Handler and Server Action server-side. A layout check alone is not enough.
- Use a `proxy.js` (Next.js 16's replacement for `middleware.js`) only for UX redirects; authorization remains in the server handlers/actions. Verify the installed Next.js 16 convention before layer 5.
- Login route: `POST /api/auth/login`. Logout clears the cookie.
- Admin pages are `noindex` and disallowed in `robots`.
- Seed the admin user once from `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`.

## 8. Images and Cloudinary

- Use `next/image` with a custom Cloudinary loader (not `next-cloudinary`) so Cloudinary performs transformations and Vercel's optimizer is bypassed.
- `src/components/CloudImage.js` is a small client wrapper that creates a per-image loader. It accepts the stored image object, `sizes`, and layout hints such as `aspect`, `crop`, and `gravity`.
- Use `c_limit` for natural-aspect images, `c_fill` for square thumbnails and the About portrait, and `q_auto` everywhere. `q_auto:good` remains an option for project detail.
- Always pass stored `width` and `height` to prevent layout shift.
- Write accurate `sizes` values per layout:
  - Home tiles: `(min-width: 1536px) 344px, (min-width: 1280px) 280px, (min-width: 640px) calc(25vw - 40px), calc(45vw - 29px)`
  - Category project cards: `(min-width: 896px) 848px, calc(100vw - 3rem)`
  - Project detail: `(min-width: 960px) 896px, calc(100vw - 4rem)`
  - About portrait: `(min-width: 1536px) 475px, (min-width: 1280px) 389px, (min-width: 640px) calc(33.33vw - 37px), calc(58.33vw - 47px)`
  - Contact posters: `(min-width: 768px) 20vh, calc(25vw - 28px)`
- Use `blurDataURL` placeholders. The layer 2 backfill generated them for all existing images and the About portrait; new uploads generate them at upload time.
- Above-the-fold images use Next.js 16's `preload`, `loading="eager"`, or `fetchPriority="high"`; the deprecated `priority` prop is not used. Lazy-load everything else.
- Lightbox loads the larger transform only when opened.
- Use `next/font` for fonts.
- With a custom loader, `images.remotePatterns` is not required.
- Contact posters (`v2`, `Kindness`, `SEv`, `cumbia`) stay as constants with public ids and dimensions; they are not admin-editable for now.
- Direct uploads:
  1. Admin-only Route Handler returns a signed Cloudinary upload signature.
  2. The browser uploads directly to Cloudinary with progress.
  3. Only `url`, `publicId`, `width`, `height`, and blur data are saved to MongoDB.
  4. Deleting an image or project also deletes the Cloudinary asset by `publicId` server-side.
- Multer is not needed. It is Express middleware for parsing multipart uploads, and image bytes never reach a Next.js route.

## 9. SEO

- `generateMetadata` on every public page with a unique title, description, and canonical URL.
- Fall back to `title`/`description` when `seoTitle`/`seoDescription` are empty.
- Default site description comes from `siteDescription` when set, otherwise from the first ~155 characters of `about.bio`.
- Open Graph and Twitter images use the thumbnail cropped to 1200×630 via Cloudinary.
- `app/sitemap.js` and `app/robots.js` are built from published content.
- JSON-LD:
  - `Person` on About.
  - `CreativeWork` or `ImageObject` on project pages.
- Public email protection (already implemented in layer 3):
  - Store the full email in `SiteSettings.contact.email`.
  - In the server component, split it and pass `user` and `domain` as separate props to `EmailLink`.
  - Never pass the full address as one prop, and never include it in metadata, JSON-LD, sitemap, robots, or server-rendered text.
  - `EmailLink` assembles the address only after hydration and renders a real
    `mailto:` link, with a non-JS fallback. The hydration gate is
    `useSyncExternalStore` (`src/lib/use-hydrated.js`) instead of a
    `useEffect` + `setState`, because the installed React lint rules reject
    synchronous state updates inside effects.
  - `PhoneLink` uses the same split-props technique with `prefix` and `rest`.

## 10. Reordering

- **Images within a project:** `@dnd-kit/sortable`, small Cloudinary thumbnails. The client sends an ordered list of image `_id`s. The server rebuilds the array from the database, verifies the ids match the current images exactly, and returns `409` on mismatch.
- **Projects within a category:** list all projects in the category, including unpublished, and drag to reorder. On save, renumber `displayOrder` to `0..n-1` with one `bulkWrite`, filtering by both `_id` and `category`.
- Both actions revalidate the affected category and project paths.

## 11. Caching and revalidation (Next.js 16)

`cacheComponents` is already enabled. Caching APIs differ from older Next.js versions, so verify against the installed Next.js 16 docs before implementing layer 9.

- Public data fetches in `src/lib/public-data.js` use `"use cache"` with
  `cacheLife("max")` and the tags `projects`, `categories`, `category:{slug}`,
  and `settings`.
- Use `revalidateTag`/`revalidatePath` after admin mutations.
- `generateStaticParams` covers published categories and projects. The build
  fails if there are no published projects, so keep at least one project
  published.
- New projects/categories must be reachable after revalidation; verify the `dynamicParams`/`use cache` behavior in Next.js 16 before relying on it.
- Do not use the Edge runtime for anything that talks to MongoDB.

## 12. Environment variables

Document every required variable in `.env.example`. Only browser-visible values get `NEXT_PUBLIC_`.

| Variable | Scope | Used by |
| --- | --- | --- |
| `MONGO_URI` | Server | DB connection |
| `NEXT_PUBLIC_SITE_URL` | Public | Canonical URLs, metadata, sitemap |
| `JWT_SECRET` | Server | Auth |
| `ADMIN_NAME` | Server | Admin seed |
| `ADMIN_EMAIL` | Server | Admin seed |
| `ADMIN_PASSWORD` | Server | Admin seed |
| `CLOUDINARY_URL` | Server | Cloudinary SDK (contains the API key and secret) |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Public | Browser image loader (not a secret) |

The Cloudinary SDK reads `CLOUDINARY_URL` directly, so separate
`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET`
variables are not used.

## 13. Vercel and serverless notes

- Vercel functions have a ~4.5 MB request body limit. Never upload images through Next.js API routes; use signed direct-to-Cloudinary uploads.
- Cache the Mongoose connection on `globalThis` with `bufferCommands: false` and a small `maxPoolSize`.
- Static generation at build time needs network access to Atlas. Allow Vercel's build/runtime IPs in Atlas, or use a private endpoint.
- Set the Vercel project root directory to `new-portfolio-dina/`.
- Use the Node.js runtime for all database work.
- Keep Cloudinary transformations in the image URLs; do not route images through Vercel's optimizer.
- No WebSockets, cron jobs, or long-running jobs exist in the legacy app. If any appear later, they need a separate service.

## 14. Layer plan

1. **DB connection and models** — `src/lib/db.js`, models, `.env.example`, legacy data copy, image-dimension backfill, indexes, seed/check scripts.
2. **Cloudinary** — per-image loader, `CloudImage` wrapper, URL helpers, deletion/signature helpers, blur backfill, About portrait backfill.
3. **Public pages** — public layout, home, category, project, about, contact, 404s, footer, lightbox, `EmailLink`/`PhoneLink`, mobile-first styling.
4. **SEO** — metadata, canonical URLs, OG/Twitter images, sitemap, robots, JSON-LD.
5. **Auth and admin layout** — login, session cookie, route guards, admin shell, `noindex`.
6. **Admin CRUD** — categories, projects, settings; slug generation; Cloudinary cleanup.
7. **Reordering** — images within a project and projects within a category.
8. **Direct uploads** — signed signature route, client upload with progress, metadata persistence.
9. **Revalidation** — final tag/path wiring, verify static generation and on-demand updates in production.

## 15. Risks and edge cases

- **Legacy image dimensions:** all existing images lacked `width`/`height`; the layer 1 migration backfilled them before required validation is exercised.
- **Cloudinary configuration:** `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` must match the cloud name inside `CLOUDINARY_URL`; `npm run cloudinary:check` verifies this and fetches real transforms.
- **Next.js 16 image API:** `priority` is deprecated. Use `preload`, `loading="eager"`, or `fetchPriority="high"` only for above-the-fold images.
- **Hardcoded Contact posters:** they are constants with public ids, dimensions, and blur placeholders. Update them if the assets are replaced.
- **Settings singleton:** backfill `key: "main"` before creating the unique index, and use the native collection because `immutable` blocks normal updates.
- **`.lean()` and removed fields:** `lean()` can return fields no longer in the schema. The migration unsets project `layout` so it does not leak into public payloads.
- **Slug changes:** title edits must not silently change slugs. Add redirects if a slug changes.
- **Unique project titles:** the legacy schema makes `title` globally unique. Keep it for now; revisit if the designer needs duplicate titles across categories.
- **Category ordering:** `displayOrder` is backfilled `1..n` in creation order. The admin reorder screen in layer 7 renumbers it.
- **Empty categories:** a category without published projects returns 404 and is hidden from the home page.
- **404 status codes:** published categories and projects are fully prerendered, so
  they are served as static pages. An unknown slug is rendered dynamically, and
  Next.js 16 streams the not-found UI, so the first response is `200` with a
  `<meta name="robots" content="noindex" />` tag and later responses are `404`.
  This is the documented Next.js behavior for `notFound()` after streaming
  starts. Verify it in layer 9 and decide whether `dynamicParams = false` is
  worth the loss of on-demand routes for newly published work.
- **Published flag:** `scripts/db-publish-existing.mjs` must only run during the cutover. Running it later republishes drafts.
- **Email scraping:** the public email must never appear as a single string in HTML, props, metadata, or JSON-LD.
- **Next.js 16 caching:** `cacheComponents` changes the caching model; verify APIs before implementing tags and revalidation.
- **Atlas access from Vercel:** build-time prerendering and runtime functions must be able to reach Atlas.
- **Do not touch `legacy/` or `main`.** Work only on the current branch.
