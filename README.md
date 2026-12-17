# GastroOrdu

![CI](https://github.com/ImAnurath/gastrordu/actions/workflows/ci.yml/badge.svg)

Website for the **YEDAŞ Gastro Ordu Turizm & Gastronomi Festivali** (Ordu, Turkey). Turkish-only, content managed through a Payload CMS admin panel at `/admin`.

## Stack

- **Next.js 16** (App Router, Turbopack) · React 19 · Tailwind CSS v3
- **Payload CMS 3** (Postgres adapter, Lexical editor, S3/R2 storage plugin)
- **Vitest 4** + Testing Library

## Running locally

Requires Node 24 and a local Postgres.

```bash
npm install
cp .env.example .env      # fill in DATABASE_URL, PAYLOAD_SECRET, NEXT_PUBLIC_SERVER_URL
npm run dev               # http://localhost:3000, admin at /admin
npm run seed              # optional: load the initial site content into an empty DB
npx cross-env NODE_OPTIONS=--no-deprecation payload run scripts/backfill-blur.ts  # blurred placeholders for images uploaded before they existed (safe to repeat)
```

In development Payload pushes schema changes to the database automatically. When you change a collection, global or block, generate a migration and commit it:

```bash
npm run payload migrate:create <name>
npm run generate:types
```

Leave `R2_BUCKET` empty locally and uploads are stored on disk in `.uploads/`.

## Environment variables

| Variable | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | yes | Postgres connection string (Neon in production). |
| `PAYLOAD_SECRET` | yes | Long random string, e.g. `openssl rand -hex 32`. |
| `NEXT_PUBLIC_SERVER_URL` | yes | Exact public origin, no trailing slash. CSRF and CORS allow this single origin, so if both `www` and the apex domain exist, redirect one to the other in Vercel. |
| `R2_BUCKET` | production | Bucket name. Empty = local disk storage. |
| `R2_ENDPOINT` | production | `https://<account-id>.r2.cloudflarestorage.com` |
| `R2_ACCESS_KEY_ID` | production | R2 API token (Object Read & Write on the bucket). |
| `R2_SECRET_ACCESS_KEY` | production | Same token. |
| `R2_PUBLIC_URL` | production | Public custom domain of the bucket, e.g. `https://media.example.com`. |
| `DATABASE_URL_TEST` | tests only | Database used by `npm run test:int`. |

## Tests

```bash
npm test            # unit tests
npm run test:int    # integration tests (needs DATABASE_URL_TEST)
```

CI (`.github/workflows/ci.yml`) runs lint, typecheck, both test suites, migrations and a production build on every push, against a Postgres 18 service.

## Deploy (Vercel + Neon + Cloudflare R2)

1. **Database:** create a Neon project and copy its connection string into `DATABASE_URL`.
2. **Media:** create an R2 bucket, attach a public custom domain to it (this is `R2_PUBLIC_URL`; do not use the rate-limited `r2.dev` URL), and create an API token with Object Read & Write. Add this CORS policy to the bucket so `/admin` can upload directly from the browser (replace the origin with `NEXT_PUBLIC_SERVER_URL`):

   ```json
   [
     {
       "AllowedOrigins": ["https://example.com"],
       "AllowedMethods": ["GET", "HEAD", "PUT"],
       "AllowedHeaders": ["content-type", "if-none-match"],
       "ExposeHeaders": ["ETag"],
       "MaxAgeSeconds": 3600
     }
   ]
   ```

3. **Vercel project:** import the repo, then set
   - Node.js version: **24.x** (also pinned in `package.json` `engines`)
   - Build command, region and which branches build come from `vercel.json`: **`npm run ci`** (runs `payload migrate`, applying the committed migrations in `src/migrations`, then `next build`, so a failed migration fails the deploy before anything goes live), region `fra1` (next to the Neon database), and only `master` and `staging` build (`scripts/vercel-should-build.mjs`; every other branch, and any deploy without a git branch, is skipped).
   - Environment variables: everything in the table above except `DATABASE_URL_TEST`. `NEXT_PUBLIC_SERVER_URL` is required at build time (the production build fails without it).
   - **Scope the live variables to *Production* only** and the staging ones to the `staging` environment only (see Staging below). The build command runs migrations, so a build that receives the wrong `DATABASE_URL` migrates the wrong database.
4. **Deploy**, then open `/admin` **immediately**. On an empty database it shows the "create first user" screen, which is open to anyone until the first account exists, and that account becomes the Süper Yönetici. Create it before attaching the public domain if you can (use the `*.vercel.app` URL), then confirm in `/admin/collections/users` that exactly one user exists.
   - No email adapter is configured, so "Şifremi unuttum" sends nothing. A forgotten editor password is reset by the Süper Yönetici in `/admin` (edit the user and set a new password).
5. **Seed once (optional):** to load the initial content into the production database, first make sure the migrations have been applied (a successful deploy, or `npm run ci`), because the seed never creates the schema in production. Then run from a trusted machine with production `DATABASE_URL`, `PAYLOAD_SECRET`, `NEXT_PUBLIC_SERVER_URL` and R2 variables in the environment (works in PowerShell, cmd and bash):

   ```bash
   npx cross-env NODE_ENV=production SEED_ALLOW_PRODUCTION=1 npm run seed
   ```

   `NODE_ENV=production` is mandatory: the seed refuses `SEED_ALLOW_PRODUCTION` without it, because outside production Payload would auto-push the schema and record a `dev` entry in `payload_migrations`, after which every later `payload migrate` (and so every deploy) breaks. Do not run it again later; it is meant for an empty database.

Schema in production is never pushed automatically: `push` is disabled when `NODE_ENV=production`, and migrations run only from the build step. Migrations are deliberately not run at server start (`prodMigrations`), to avoid cold-start cost and concurrent runs across serverless instances.

### Staging

`https://staging.gastroordu.com.tr` is a full second copy of the site for testing changes before they go live. It is for the developers only: Vercel Deployment Protection (Standard) asks for a Vercel login.

| | Live | Staging |
|---|---|---|
| Git branch | `master` | `staging` |
| Vercel environment | Production | custom environment `staging` (tracks branch `staging`) |
| Neon branch | `production` | `staging` (child of `production`, exempt from expiry in `neon.ts`) |
| R2 bucket / photo address | `gastrordu-media` / `media.gastroordu.com.tr` | `gastrordu-media-staging` / `media-staging.gastroordu.com.tr` |
| Local key file (ignored by git) | `.env.golive.local` | `.env.staging.local` |

`.env.staging.local` holds the same keys as the live file plus `DATABASE_URL_UNPOOLED` and `NEON_PROJECT_ID`. Staging has its own `PAYLOAD_SECRET`, R2 token (scoped to the staging bucket) and CORS rule (origin `https://staging.gastroordu.com.tr`). Never point staging at the live bucket: deleting a photo on staging would delete it from the live site.

**Releasing a change:** merge it into `staging` and push; the staging build runs the migrations on the staging database first. Check it on staging. Then fast-forward `master` to `staging` and push; that is the live release.

**Refreshing staging from live** (database and photos; editors keep working on live, staging content is throwaway):

```bash
npm run staging:refresh            # dry run: shows what would change
npm run staging:refresh -- --yes   # does it
```

It reads `.env.golive.local` and `.env.staging.local` and refuses to run if any staging value points at live (database host, bucket, photo address, site address or secret). It checks with the Neon CLI (needs `neon login`) that branch `staging` of project `NEON_PROJECT_ID` is a child of the default `production` branch and is the database in the staging file, then resets it from `production`, runs `payload migrate` on staging when the checkout is on the `staging` branch (otherwise redeploy staging in Vercel), and mirrors the live bucket into the staging bucket. The live bucket is only read. Live accounts are copied too, so the same logins work on staging.

### Notes

- The security headers include `Strict-Transport-Security` with `preload`. Submitting the domain to the browser HSTS preload list is a separate, hard-to-reverse decision for the domain owner.
- **Backups:** Neon keeps history for point-in-time restore (window depends on plan). To recover, restore to a branch/timestamp from the Neon console and point `DATABASE_URL` at it. Uploaded files live in R2 and are not covered by Neon restores.

## Offline (service worker)

The public site installs a Serwist service worker (`src/app/sw.ts`, served at `/serwist/sw.js`). It is for visitors only: nothing from `/admin`, admin JS/CSS, or `/api` (except public photo files under `/api/media/file/`) is ever saved, even for logged-in admins.

- **Saved ahead:** the JS/CSS used by public pages, the offline page and the icons (about 0.9 MB). When a page has loaded, or a new worker takes over, the page asks the worker (`gastro-warm` message) to save the home page and the current festival page (from `/offline-urls.json`) in the background: at most once a day per build, and again on the next page load if one of them failed.
- **Saved as browsed:** pages (network first, at most 60, 30 days), site files (at most 120, 30 days) and photos (at most 150, 30 days). R2 photos are saved only when R2 answers with CORS.
- **After a deploy:** the home page and the festival page are saved again with the new JS/CSS. Other saved pages are not: until their next online visit they may open offline without styling or scripts.
- **Not saved:** link prefetches, draft previews (`no-store`), the admin and its API.
- **Offline:** a saved copy shows a small banner; a page never saved shows `/offline.html`.

**Kill switch.** If the worker ever misbehaves in production, replace `src/app/sw.ts` with a worker that, on `install`, calls `self.skipWaiting()`, and on `activate`, deletes every cache (`caches.keys()` then `caches.delete`), calls `self.registration.unregister()`, and reloads its clients (`clients.matchAll()` then `client.navigate(client.url)`). Also remove `<ServiceWorker />` from the `(site)` layout (`src/app/(site)/layout.tsx`), or the page registers the worker again on every visit. Then deploy. Every visitor's browser picks it up on the next visit and returns to plain network loading. The page looks for a new worker on every load; Chrome holds that check for about 30 seconds after the browser itself was just opened.

**At go-live:** add a CORS rule on the R2 bucket allowing `GET` from the site's domain (otherwise R2 photos still show but aren't saved for offline), and check the worker on the first Vercel preview.

## Search, focal point, deadline label

- **Search** (`/arama`): the browser downloads one list of published events and news (`/arama-indeks.json`, built by `src/lib/search.ts`) and filters it on the device, so it also works offline from a saved page. Turkish letters and accents are ignored. The list is rebuilt whenever content is published, changed or unpublished.
- **Focal point:** set in the media screen ("Kırp" / odak noktası). Every cropped photo on the site keeps that point in view.
- **Deadline label:** an announcement with a deadline and no label of its own shows "Son gün …", "Yarın son gün" or "Bugün son gün" (Istanbul time). Text typed by an editor always wins.
- **Page transitions** use React's `ViewTransition` (`src/components/PageTransition.tsx`) and are off for visitors who prefer reduced motion.

## Launch open items

- Real **logo** and brand assets
- Real **social media** links
- Real Google Maps embed on `/iletisim` (currently a placeholder)
