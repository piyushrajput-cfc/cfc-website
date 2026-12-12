# CFC Website — Phase 1: Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A running Next.js + Payload app with every collection, the site settings, the old-URL redirects, real seed content from the brief, and the live site's logo and photos loaded, ready for design work to start on day 3.

**Architecture:** One Next.js App Router app with Payload CMS 3 mounted inside it (admin at `/admin`), Postgres for data, and local-disk or Vercel Blob for media depending on which env vars exist. Content lives in Payload collections and one `site-settings` global; a seed script loads the brief's section 14 through Payload's Local API and is safe to re-run. No public pages are designed in this phase.

**Tech Stack:** Next.js (latest stable, App Router, TypeScript), Payload CMS 3, `@payloadcms/db-postgres`, `@payloadcms/storage-vercel-blob`, Tailwind CSS, pnpm, Vitest, Playwright.

**Spec:** `docs/superpowers/specs/2026-12-12-cfc-website-design.md` (decisions) and `docs/BRIEF.md` (content and page specs). Executors read both. Where they disagree, the spec wins.

**Covers:** days 1–2 of the brief's build order, plus the asset pull that the spec moves to day 1.

## Roadmap (one plan per phase)

Later plans are written when their phase starts, because each depends on what the phase before it settles (design sign-off, the day-1 form test, which CFC inputs have arrived).

| Phase | Brief days | Plan file | Contents |
|---|---|---|---|
| 1 | 1–2 | this file | Scaffold, collections, settings, redirects, seed, live-site assets |
| 2 | 3–4 | `…-phase-2-design-and-services.md` | Tokens, core components, header, footer, mobile bar, Home, Services overview, three service pages. CFC sign-off after Home + one service page |
| 3 | 5–6 | `…-phase-3-content-pages.md` | About, Reviews, Careers, case study template, six case studies |
| 4 | 7 | `…-phase-4-job-map.md` | Importer, privacy geocoding, GeoJSON route, map, filters, list view, admin upload |
| 5 | 8 | `…-phase-5-quote-and-seo.md` | Native quote form, email, thank-you, GA4, metadata, JSON-LD, sitemap |
| 6 | 9–10 | `…-phase-6-qa-and-launch.md` | Design QA screenshots, Lighthouse, axe, editor guide, launch |

## Global Constraints

- Phone: `(865) 210-8012`, link `tel:+18652108012`. Email: `contact@communityfirstconstruction.com`. Address: `9111 Cross Park Drive, Suite D243, Knoxville, TN 37923`. LinkedIn: `https://www.linkedin.com/company/community-first-construction/`.
- No invented copy, numbers, names or projects. Content comes only from `docs/BRIEF.md` section 14. Gaps are marked `TODO(CFC):` and never render on the site.
- A resident's street address is never stored in Payload, written to logs or disk, or sent to the browser. No collection may have a street-address field.
- Every `media` document requires alt text.
- No reference to Contractor Foreman anywhere.
- No UI kit, no 3D, minimal dependencies. Package manager is pnpm; Node is current LTS.
- The app must boot with only `DATABASE_URL` and `PAYLOAD_SECRET` set. Every other env var is optional in development.
- Redirects must answer with status `301` exactly (Next's `permanent: true` gives 308, so use `statusCode: 301`).
- UI tasks (none in this phase beyond the scaffold's bare placeholder page) must load `ui-ux-pro-max`, `audit-suite:web-design-guidelines`, `impeccable`, `audit-suite:emil-design-engineering` and `audit-suite:make-interfaces-feel-better` first, name them in any delegated dispatch, and be reviewed against `audit-suite:web-design-guidelines`.
- Commit after every task. End each commit message with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.

## Review Focus

1. **Seed run twice:** a second `pnpm seed` must leave the same document counts, not duplicates. (Task 8)
2. **Editor reads quote requests through the API:** an `editor` user calling the REST endpoint for `quote-requests` gets nothing, not just a hidden admin menu item. (Task 5)
3. **Old URL with a query string or trailing slash:** `/portfolio/?utm_source=x` reaches `/projects?utm_source=x` with a 301 as the first response. (Task 7)
4. **Boot without optional env vars:** no `BLOB_READ_WRITE_TOKEN`, `RESEND_API_KEY` or map/GA values must not crash the app or the seed. (Tasks 1, 4)
5. **A photo that fails to download or has no usable alt text:** the asset script reports it and carries on; it never uploads a media document with empty or generic ("Before"/"After") alt text. (Task 9)

## File Structure

```
docs/BRIEF.md                         the brief (saved by Piyush)
docs/CFC_INPUTS.md                    tracker for brief section 14.8
README.md  POST_LAUNCH.md  .env.example
next.config.ts                        wires redirects()
src/payload.config.ts                 collections, global, db, storage
src/redirects.ts                      legacy URL table → Next redirect entries
src/lib/service-types.ts              service type and slug constants
src/access/roles.ts                   access functions
src/collections/{Users,Media,Pages,Services,CaseStudies,Jobs,Testimonials,Team,Roles,Articles,QuoteRequests}.ts
src/globals/SiteSettings.ts
src/fields/seo.ts                     shared SEO field group
src/seed/content.ts                   section 14 transcribed as typed data
src/seed/index.ts                     seed(payload)
scripts/seed.ts                       CLI entry for the seed
scripts/fetch-live-assets.ts          pulls logo and portfolio photos
data/live-assets/manifest.json        one entry per downloaded asset, with alt text
tests/unit/**                         Vitest, no database
tests/int/**                          Vitest against a test database
tests/e2e/**                          Playwright
```

---

### Task 1: Scaffold the app

**Files:**
- Create: the Payload blank template in the repo root (`src/app/(frontend)`, `src/app/(payload)`, `src/payload.config.ts`), `.env.example`, `README.md`, `POST_LAUNCH.md`, `docs/CFC_INPUTS.md`, `vitest.config.ts`, `playwright.config.ts`
- Test: `tests/e2e/smoke.spec.ts`, `tests/unit/env-example.test.ts`

**Interfaces:**
- Produces: scripts `pnpm dev`, `pnpm build`, `pnpm test` (Vitest unit), `pnpm test:int` (Vitest with `DATABASE_URL` pointing at `cfc_website_test`), `pnpm test:e2e` (Playwright, starts the dev server), `pnpm seed`. Path alias `@/*` → `src/*`. Payload config default export at `src/payload.config.ts`.

- [ ] **Step 1: Check the gate.** Run: `test -s docs/BRIEF.md && grep -q "14.8 Still needed from CFC" docs/BRIEF.md && echo OK`. Expected: `OK`. If not, stop and ask Piyush to save the brief there. Do not rewrite it from memory.
- [ ] **Step 2: Scaffold.** Generate Payload's blank template with the Postgres adapter into a temp folder (`pnpm dlx create-payload-app@latest`, template `blank`, db `postgres`) and move its contents into the repo root, keeping the existing `docs/` and `.git`. Add Tailwind CSS per the current Next.js guide, scoped to `src/app/(frontend)`. Replace the template's frontend home page with a bare page containing only `<h1>Community First Construction</h1>`.
- [ ] **Step 3: Local databases.** Create local Postgres databases `cfc_website` and `cfc_website_test`. Put `DATABASE_URL` and a generated `PAYLOAD_SECRET` in `.env` (git-ignored).
- [ ] **Step 4: Write `.env.example`** with exactly the 13 names in section 10 of the brief, in that order, with `QUOTE_NOTIFY_EMAIL` and `NEXT_PUBLIC_SITE_URL` pre-filled as the brief shows and a comment marking only `DATABASE_URL` and `PAYLOAD_SECRET` as required.
- [ ] **Step 5: Write the failing tests.**

```ts
// tests/unit/env-example.test.ts
const names = ['DATABASE_URL','PAYLOAD_SECRET','BLOB_READ_WRITE_TOKEN','RESEND_API_KEY','QUOTE_NOTIFY_EMAIL','BUILDERTREND_LEAD_FORM_URL','BUILDERTREND_PORTAL_URL','TURNSTILE_SITE_KEY','TURNSTILE_SECRET_KEY','NEXT_PUBLIC_GA_ID','NEXT_PUBLIC_SITE_URL','NEXT_PUBLIC_MAP_STYLE_URL','PAYCOM_JOBS_URL']
test('.env.example lists every variable', () => {
  const file = readFileSync('.env.example', 'utf8')
  for (const n of names) expect(file).toMatch(new RegExp(`^${n}=`, 'm'))
})
```

```ts
// tests/e2e/smoke.spec.ts
test('home renders', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Community First Construction')
})
test('admin renders', async ({ page }) => {
  const res = await page.goto('/admin')
  expect(res?.status()).toBeLessThan(400)
})
```

- [ ] **Step 6: Run them.** `pnpm test && pnpm test:e2e`. Expected: both pass. Then run `pnpm build`. Expected: exits 0.
- [ ] **Step 7: Write the docs.** `README.md`: what the project is, prerequisites, the six scripts, how to create the two databases. `POST_LAUNCH.md`: the items in section 13 of the brief plus "3D elements" and "quote request retention period". `docs/CFC_INPUTS.md`: a table with one row per item in section 14.8 of the brief and columns Item, Needed by, Status (`waiting`), Stand-in (from the table in section 5.2 of the spec), Received.
- [ ] **Step 8: Commit.** `git add -A && git commit -m "Scaffold Next.js + Payload app"`

---

### Task 2: Service type constants

**Files:**
- Create: `src/lib/service-types.ts`
- Test: `tests/unit/service-types.test.ts`

**Interfaces:**
- Produces:

```ts
export const SERVICE_TYPES = ['renovation','home-set','infill','infrastructure','skirting-decks','storm-response'] as const
export type ServiceType = (typeof SERVICE_TYPES)[number]
export const SERVICE_SLUGS = ['renovation','home-inventory','infrastructure'] as const
export type ServiceSlug = (typeof SERVICE_SLUGS)[number]
export const SERVICE_TYPES_BY_SLUG: Record<ServiceSlug, readonly ServiceType[]>
export const LEGEND_GROUPS: readonly { key: string; label: string; types: readonly ServiceType[] }[]
```

- [ ] **Step 1: Write the failing test.**

```ts
test('service pages filter to the right job types', () => {
  expect(SERVICE_TYPES_BY_SLUG).toEqual({
    renovation: ['renovation'],
    'home-inventory': ['home-set', 'infill', 'skirting-decks'],
    infrastructure: ['infrastructure', 'storm-response'],
  })
})
test('legend has five groups covering all six types once', () => {
  expect(LEGEND_GROUPS.map(g => g.label)).toEqual(['Renovation','Home set / infill','Infrastructure','Skirting and decks','Storm response'])
  expect(LEGEND_GROUPS.flatMap(g => g.types).sort()).toEqual([...SERVICE_TYPES].sort())
})
```

- [ ] **Step 2:** Run `pnpm test service-types`. Expected: FAIL, module not found.
- [ ] **Step 3:** Implement the constants in `src/lib/service-types.ts`.
- [ ] **Step 4:** Run `pnpm test service-types`. Expected: PASS.
- [ ] **Step 5: Commit.** `git commit -am "Add service type constants"` (after `git add`).

---

### Task 3: Users and access roles

**Files:**
- Create: `src/access/roles.ts`
- Modify: `src/collections/Users.ts`
- Test: `tests/unit/access.test.ts`

**Interfaces:**
- Produces: `users` collection with a required select field `role` (`'admin' | 'editor'`, default `'editor'`); only admins may create, delete or change `role` on users.

```ts
// src/access/roles.ts — all are Payload Access functions
export const isAdmin: Access            // true only when req.user?.role === 'admin'
export const isAdminOrEditor: Access    // true for any logged-in user
export const anyone: Access             // always true
export const publishedOrLoggedIn: Access // logged-in → true; else { _status: { equals: 'published' } }
```

- [ ] **Step 1: Write the failing test.** Call each function with `{ req: { user } }` for `user` = `undefined`, `{ role: 'editor' }`, `{ role: 'admin' }` and assert: `isAdmin` → false, false, true; `isAdminOrEditor` → false, true, true; `anyone` → true ×3; `publishedOrLoggedIn` → `{ _status: { equals: 'published' } }`, true, true.
- [ ] **Step 2:** Run `pnpm test access`. Expected: FAIL.
- [ ] **Step 3:** Implement `roles.ts` and add the `role` field and access rules to `Users.ts`.
- [ ] **Step 4:** Run `pnpm test access`. Expected: PASS.
- [ ] **Step 5: Commit.** `"Add admin and editor roles"`

---

### Task 4: Media and content collections

**Files:**
- Create: `src/fields/seo.ts`, `src/collections/{Media,Pages,Services,CaseStudies,Testimonials,Team,Roles,Articles}.ts`
- Modify: `src/payload.config.ts` (register collections; storage adapter)
- Test: `tests/unit/collections.test.ts`, `tests/int/media-alt.test.ts`

**Interfaces:**
- Consumes: access functions from Task 3; `SERVICE_TYPES` from Task 2.
- Produces: collection slugs `media`, `pages`, `services`, `case-studies`, `testimonials`, `team`, `roles`, `articles`. `seoField` (a group named `seo` with `title`, `description`, `image`). Field names are exactly those in section 6 of the brief, camelCase, with these additions and pins:
  - `media`: `alt` (text, required).
  - `services`: `items` rows are `{ heading, body, anchor }`; plus `heroImage` (upload → media), `outcomeHeadline`, `steps` (array of `{ title, body }`), `stepsConfirmed` (checkbox, default false), `faqs` (array of `{ question, answer }`), `relatedCaseStudies`, `ctaLabel`.
  - `case-studies`: `beforeAfterPairs` rows are `{ before, after, caption }`; `homes` is text (the brief has "40+"); `featured` checkbox.
  - `testimonials`: `quote` rich text, `shortQuote` textarea, `youtubeId`, `featured`.
  - `articles`: `sourceLinkedInUrl`, `publishedAt`.
  - Drafts (`versions: { drafts: true }`) on `pages`, `services`, `case-studies`, `articles`, with read access `publishedOrLoggedIn`. Other collections: read `anyone`. All: create/update `isAdminOrEditor`, delete `isAdmin`.
- Storage: register `vercelBlobStorage` for `media` only when `process.env.BLOB_READ_WRITE_TOKEN` is set; otherwise Payload's default local disk (`media/`, git-ignored).

- [ ] **Step 1: Write the failing unit test.** Import the built config and assert: the eight slugs exist; `media` has a field `alt` with `required: true`; `services.items` contains `heading`, `body`, `anchor`; `services` has `stepsConfirmed` with `defaultValue: false`; the four draft collections have `versions.drafts` truthy.
- [ ] **Step 2: Write the failing integration test** (`tests/int/media-alt.test.ts`): with `getPayload({ config })`, creating a `media` document from a 1×1 PNG buffer without `alt` rejects with a validation error; with `alt: 'Test pixel'` it resolves. Run with `BLOB_READ_WRITE_TOKEN` unset.
- [ ] **Step 3:** Run `pnpm test collections && pnpm test:int media-alt`. Expected: FAIL.
- [ ] **Step 4:** Implement the field group, the collections and the config changes.
- [ ] **Step 5:** Run both again. Expected: PASS. Run `pnpm payload generate:types`. Expected: `src/payload-types.ts` updated with no errors.
- [ ] **Step 6: Commit.** `"Add media and content collections"`

---

### Task 5: Jobs and quote requests

**Files:**
- Create: `src/collections/Jobs.ts`, `src/collections/QuoteRequests.ts`
- Modify: `src/payload.config.ts`
- Test: `tests/unit/jobs-privacy.test.ts`, `tests/int/quote-requests-access.test.ts`

**Interfaces:**
- Consumes: `SERVICE_TYPES`; access functions.
- Produces:
  - `jobs` fields: `jobId` (text, required, unique, indexed), `communityName`, `showName` (checkbox, default false), `city`, `state` (2-letter text), `zip`, `lat`, `lng` (numbers), `serviceType` (select from `SERVICE_TYPES`, required), `homes` (number), `completionMonth` (text, `YYYY-MM`), `photo` (upload → media), `caseStudy` (relationship → case-studies), `published` (checkbox, default true). Read: `anyone`.
  - `quote-requests` fields: `communityName`, `city`, `state`, `services` (select, hasMany: `renovation`, `sourcing-set`, `infrastructure`, `skirting-decks`, `storm-response`, `other`), `homesOrLots`, `timeline`, `name`, `role`, `email`, `phone`, `notes`, `emailSent` (checkbox), `sentToBuildertrend` (checkbox, default false). Timestamps on. Access: read, update, delete `isAdmin`; create `() => false` (the form will write through the Local API with `overrideAccess`). Admin list default columns: `createdAt`, `communityName`, `name`, `sentToBuildertrend`; hidden from non-admins in the admin nav.

- [ ] **Step 1: Write the failing privacy test.** Walk every collection's and global's fields recursively and assert no field name matches `/street|address|addr/i`, with one allowed exception: `site-settings.address` (CFC's own office).
- [ ] **Step 2: Write the failing access test.** Seed one `quote-requests` document with `overrideAccess: true`. Then with the Local API and `overrideAccess: false`: as an `editor` user, `find` returns 0 docs or throws Forbidden; as `admin`, returns 1; with no user, `create` throws Forbidden.
- [ ] **Step 3:** Run `pnpm test jobs-privacy && pnpm test:int quote-requests`. Expected: FAIL.
- [ ] **Step 4:** Implement both collections and register them.
- [ ] **Step 5:** Run both again. Expected: PASS.
- [ ] **Step 6: Commit.** `"Add jobs and quote request collections"`

---

### Task 6: Site settings global

**Files:**
- Create: `src/globals/SiteSettings.ts`
- Modify: `src/payload.config.ts`
- Test: `tests/unit/site-settings.test.ts`

**Interfaces:**
- Produces: global slug `site-settings`, read `anyone`, update `isAdminOrEditor`. Fields: `phone`, `phoneHref`, `email`, `address`, `linkedinUrl`, `tagline`, `purpose`, `stats` (array of `{ label, y2024, y2025, y2025IsYearToDate }`), `whyCfc` (array of `{ heading, body }`), `values` (array of `{ name, line }`), `problems` (array of `{ sentence, serviceSlug, anchor }`, the service finder), `trust` (array of `{ label, detail }`), `crewCallout`, `buildertrendLeadFormEmbed` (code), `buildertrendPortalUrl`, `paycomJobsUrl`.

- [ ] **Step 1: Write the failing test.** Assert the global exists with every field name above and that `stats` rows carry the four sub-fields.
- [ ] **Step 2:** Run `pnpm test site-settings`. Expected: FAIL.
- [ ] **Step 3:** Implement and register the global.
- [ ] **Step 4:** Run `pnpm test site-settings jobs-privacy`. Expected: both PASS.
- [ ] **Step 5: Commit.** `"Add site settings global"`

---

### Task 7: Legacy redirects

**Files:**
- Create: `src/redirects.ts`
- Modify: `next.config.ts`
- Test: `tests/unit/redirects.test.ts`, `tests/e2e/redirects.spec.ts`

**Interfaces:**
- Produces:

```ts
export const LEGACY_REDIRECTS: readonly [from: string, to: string][]
export function buildRedirects(): { source: string; destination: string; statusCode: 301 }[]
```

- [ ] **Step 1: Write the failing unit test.**

```ts
test('table matches the brief', () => {
  expect(LEGACY_REDIRECTS).toEqual([
    ['/home-renovation-services/infrastructure', '/services/infrastructure'],
    ['/home-renovation-services/home-inventory', '/services/home-inventory'],
    ['/home-renovation-services', '/services'],
    ['/portfolio', '/projects'],
    ['/testimonials', '/reviews'],
    ['/career', '/careers'],
    ['/news', '/insights'],
  ])
})
test('every entry is a 301', () => {
  for (const r of buildRedirects()) expect(r.statusCode).toBe(301)
})
```

- [ ] **Step 2: Write the failing e2e test.** For each of the 7 old paths, in both forms (`/x` and `/x/`), request with `maxRedirects: 0` and assert status `301` and a `location` whose pathname is the new URL. Add one case: `/portfolio/?utm_source=x` → 301 with location pathname `/projects` and search `?utm_source=x`. Add one negative case: `/careers` does not redirect to itself in a loop (status is not 301).
- [ ] **Step 3:** Run `pnpm test redirects && pnpm test:e2e redirects`. Expected: FAIL.
- [ ] **Step 4:** Implement `buildRedirects()` and return it from `redirects()` in `next.config.ts`. The trailing-slash form must answer 301 on the first response, not Next's own 308 slash-normalising hop: emit a source for each form, and verify against the e2e test which Next setting (if any) is needed.
- [ ] **Step 5:** Run both again. Expected: PASS (15 redirect cases + 1 negative).
- [ ] **Step 6: Commit.** `"Add 301 redirects from old URLs"`

---

### Task 8: Seed content from the brief

**Files:**
- Create: `src/seed/content.ts`, `src/seed/index.ts`, `scripts/seed.ts`
- Test: `tests/int/seed.test.ts`, `tests/unit/seed-content.test.ts`

**Interfaces:**
- Consumes: all collections and the global; generated types from `src/payload-types.ts`.
- Produces: `export async function seed(payload: Payload): Promise<void>` in `src/seed/index.ts`; `pnpm seed` runs it via `payload run scripts/seed.ts`. Upsert keys: `slug` for pages, services, case-studies and articles; `name` for team and testimonials; `title` for roles; `jobId` for jobs. The seed also creates one admin user from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` if both are set and no user exists; it never prints the password.

Content rules for `content.ts`:
- Transcribe section 14 of `docs/BRIEF.md` word for word. Fix only the bugs listed in section 1 of the brief (for example, no stray `”` at the end of the CEO bio).
- Services: slugs `renovation`, `home-inventory`, `infrastructure`. Items: Home Inventory 5, Infrastructure 5, Renovation 6 (structural repairs; siding and roofing; flooring; painting; complete interior upgrades; energy-efficiency improvements). Each item's `anchor` is a kebab-case slug of its heading. Renovation items have a heading only where the brief gives no description. `steps` are drafted from 14.2 with `stepsConfirmed: false`. `faqs` empty.
- Case studies: six, slugs `oak-grove-infill`, `acs-communities-turnaround`, `blank-family-manteno`, `project-377`, `project-408`, `reno-abr-14`. The first three `featured: true` and published; the last three published without location facts. Leave every `TODO(CFC)` fact empty, never as the literal text.
- Testimonial: Nick Najjar, ACS Communities, `youtubeId: 'qsTQRAIQbuU'`. The brief does not contain his quote text: leave `quote` empty and add a row to `docs/CFC_INPUTS.md` asking for it (the asset task may recover it from the live `/testimonials` page).
- Articles: three drafts (`_status: 'draft'`), titles from 14.6, empty body.
- Roles: `Mobile Home Repair Technician`, `Home Renovation Specialist`, both `active`.
- Jobs: two sample rows. `sample-oak-grove`: Oak Grove MHC, Albany, GA, `infill`, lat `31.5785`, lng `-84.1557`, `completionMonth` left empty (the brief gives only "Fall 2025"). `sample-manteno`: Manteno, IL, `skirting-decks`, lat `41.2506`, lng `-87.8314`, homes `5`. `showName: true` for Oak Grove only.
- Site settings: contact details from Global Constraints; tagline `We Renovate Homes`; purpose `Transforming Homes. Elevating Communities. Building Value.`; stats rows `Home renovations 102/99`, `Home sets 119/78`, `Completed projects 221/177`, all `y2025IsYearToDate: true`; three `whyCfc`; six `values`; five `problems` with the targets in section 7 of the brief; `trust` empty.

- [ ] **Step 1: Write the failing unit test** on `content.ts`: stats equal the three rows above; `values` has 6 entries and includes `{ name: 'Grit', line: "Git 'er done." }`; `problems` has 5; service item counts are 6/5/5; no string anywhere in the exported content contains `TODO`, `Contractor Foreman`, `1234567890` or `info@communityfirst.com`; the CEO bio does not end with `”`.
- [ ] **Step 2: Write the failing integration test:** run `seed(payload)` twice against the test database, then assert counts: services 3, case-studies 6 (3 featured), testimonials 1, team 3, roles 2, articles 3 (all draft), jobs 2; `site-settings.phoneHref === 'tel:+18652108012'`; counts are identical after the second run.
- [ ] **Step 3:** Run `pnpm test seed-content && pnpm test:int seed`. Expected: FAIL.
- [ ] **Step 4:** Write `content.ts`, then `seed()` and the CLI entry.
- [ ] **Step 5:** Run both again. Expected: PASS. Run `pnpm seed` against the dev database and open `/admin` to confirm the documents appear.
- [ ] **Step 6: Commit.** `"Seed CMS from the brief's content inventory"`

---

### Task 9: Pull the logo, colours and photos from the live site

**Files:**
- Create: `scripts/fetch-live-assets.ts`, `data/live-assets/manifest.json`, `data/live-assets/brand.json`
- Modify: `src/seed/index.ts` (upload media from the manifest and attach before/after pairs), `docs/CFC_INPUTS.md`
- Test: `tests/unit/asset-manifest.test.ts`, `tests/int/seed-media.test.ts`

**Interfaces:**
- Produces:
  - `pnpm fetch-assets` downloads into `data/live-assets/files/` (git-ignored) from `https://communityfirstconstruction.com/` pages `/`, `/portfolio`, `/career`, `/testimonials`. It uses a generic user agent, sends no personal details, and skips files already present.
  - `manifest.json`: array of `{ file, sourceUrl, kind: 'logo' | 'portfolio' | 'other', project?: '377' | '408' | 'abr-14', pair?: number, side?: 'before' | 'after', alt: string }`.
  - `brand.json`: `{ orange: string, charcoal: string, source: string }`, hex values sampled from the live CSS and logo.
  - A failed download is listed in the script's final report and left out of the manifest; the script exits 0 if at least the logo and one photo succeeded.

- [ ] **Step 1: Write the failing manifest test:** every entry has a non-empty `alt` of at least 15 characters that is not `Before`, `After`, or a filename; every `portfolio` entry has a `project`; `pair` + `side` appear together or not at all; `brand.json` has two valid 6-digit hex colours.
- [ ] **Step 2:** Run `pnpm test asset-manifest`. Expected: FAIL.
- [ ] **Step 3:** Write the script and run `pnpm fetch-assets`. Expected: a report listing downloaded and failed files; about 97 portfolio images.
- [ ] **Step 4: Write alt text by looking at each image** and record it in the manifest, in the brief's style ("Kitchen of Project #408 after renovation with new cabinets and flooring"). Pair before/after images per project. Where a "before" is a screenshot, keep the pair but note it in `docs/CFC_INPUTS.md`.
- [ ] **Step 5: Record what else the pages reveal** in `docs/CFC_INPUTS.md`: the full Paycom iframe URL from `/career` (set as the stand-in for `paycomJobsUrl` in the seed) and Nick Najjar's quote text from `/testimonials` if present (add to `content.ts` word for word).
- [ ] **Step 6: Write the failing integration test:** after `seed(payload)`, `media` count equals the manifest length; every media doc has non-empty `alt`; case study `project-408` has 5 `beforeAfterPairs`, `project-377` has 5, `reno-abr-14` has 7; a second seed run does not add media.
- [ ] **Step 7:** Extend `seed()` to upload from the manifest (keyed on `file`) and attach pairs and galleries. Run `pnpm test asset-manifest && pnpm test:int seed-media`. Expected: PASS.
- [ ] **Step 8: Commit.** `"Pull live-site assets and attach them to case studies"`

---

### Task 10: Preview deployment

Needs accounts only Piyush or CFC can create. If they are not ready, skip this task, note it in `docs/CFC_INPUTS.md`, and carry on locally; it must be done before the day-9 review.

**Files:**
- Modify: `README.md` (deploy section)

- [ ] **Step 1: Confirm with Piyush** that a GitHub repo, a Vercel project, a hosted Postgres database and a Blob store exist, and that pushing this repo to GitHub is approved. Do not create accounts or push without that.
- [ ] **Step 2:** Push, connect the repo to the Vercel project, and set `DATABASE_URL`, `PAYLOAD_SECRET`, `BLOB_READ_WRITE_TOKEN` and `NEXT_PUBLIC_SITE_URL` for the Preview environment (Piyush enters secret values himself).
- [ ] **Step 3:** Run the seed against the hosted database. Expected: same counts as Task 8.
- [ ] **Step 4: Verify.** The preview URL returns 200 for `/` and `/admin`, and `/portfolio` returns 301 to `/projects`.
- [ ] **Step 5: Commit** the README deploy notes. `"Document preview deployment"`

---

## Done when

- `pnpm test`, `pnpm test:int`, `pnpm test:e2e` and `pnpm build` all pass.
- `/admin` shows the seeded services, case studies with photos, team, roles, testimonial, draft articles, two sample jobs and site settings.
- All 14 old-URL forms answer 301 to the right page.
- `docs/CFC_INPUTS.md` is current, and the Phase 2 plan can be written.
