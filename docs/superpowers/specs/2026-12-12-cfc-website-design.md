# CFC Website Rebuild — Design

Date: 2026-12-12
Status: awaiting approval
Source of truth for content and page specs: the build brief, to be saved as `docs/BRIEF.md` (referred to below as "the brief", with its section numbers).

This document does not repeat the brief. It records why the site exists, the decisions made on top of the brief, and what is left to the builder. Where this document and the brief disagree, this document wins.

## 1. Intent

Community First Construction (CFC) sells to manufactured-home community owners, and its website is the main sales channel. The current site loses leads: its quote form posts to Contractor Foreman, a tool CFC has retired, and its phone link dials a placeholder number. The rebuild replaces it in 10 working days.

A visitor arrives with a problem (vacant lots, ageing homes, failing water lines, storm damage, missing skirting). The site must take them from that problem to the right service, to proof, and to **Get a Quote**, in two clicks.

## 2. Goals, non-goals, anti-goals

**Goals**
- Every quote request reaches a person at CFC. No lead is lost.
- A visitor sees all three services and every sub-service without opening more than one page.
- The job map shows CFC's full footprint: one marker per completed job.
- CFC staff edit jobs, case studies, testimonials, roles and articles without a deploy.
- The acceptance criteria in section 12 of the brief are met.

**Non-goals (go to `POST_LAUNCH.md`)**
- Everything in section 13 of the brief.
- A live Buildertrend sync.
- A native careers application form.
- 3D elements (Three.js or similar). Left out for now by Piyush on 2026-12-12; the flat job map is the only WebGL.

**Anti-goals (the site has failed if any of these is true, even if it works)**
- A page looks like a generic template.
- Any invented copy, number, name or project appears. Gaps are marked `TODO(CFC):` in the CMS or code and hidden on the live site.
- A resident's street address is stored in Payload or reaches the browser.
- A section shows empty, with placeholder text, or with "N/A".
- Polish is cut to save time. Scope is cut instead.

## 3. Constraints

- **Time:** 10 working days, in the brief's day order (section 11).
- **Stack:** fixed by section 3 of the brief. No UI kit. Minimal dependencies.
- **Inputs:** on 2026-12-12, CFC has supplied none of the items in section 14.8 of the brief.
- **Content:** only section 14 of the brief and what CFC supplies later.
- **Quality targets:** WCAG 2.2 AA; Lighthouse mobile Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95.

## 4. Approaches considered

**A. Brief's order, live-site stand-ins (chosen).** Keep the day order. On day 1, pull the logo, brand colours and the 97 portfolio photos from the current public site, so the day-3 design review uses real job photos. Build against the brief's fallbacks wherever CFC's inputs are missing, and swap real inputs in as they arrive. Trade-off: until CFC sorts the Buildertrend side, each emailed lead is typed into Buildertrend by hand.

**B. Plumbing first, design when assets arrive.** Content model, map and forms first; design last. Rejected: design sign-off would slide into week two with no time to act on feedback, which breaks the brief's "cut scope, never polish" rule.

**C. Two-day stopgap page, then the full site.** Stops the lead leak this week. Rejected for now: costs about a day and needs domain access that CFC has not yet given. Worth revisiting if domain access arrives early and launch slips.

Piyush was shown all three with A recommended. He replied with the UI-skills requirement (section 6) and did not object to A; approving this document confirms A.

## 5. Decisions on top of the brief

Each of these is a call made in design, not something CFC has confirmed.

### 5.1 Project setup
- Lives at `~/Documents/cfc-website`, its own git repo. Package manager: pnpm. Node: current LTS.
- The brief is saved in the repo as `docs/BRIEF.md` (Piyush drops in his original file, so the copy is exact; this must exist before day 2) so the seed script and builders work from the exact copy.
- `docs/CFC_INPUTS.md` tracks every item from section 14.8: status, date received, where it was used, and what stand-in is in place. It is the single list to send CFC.

### 5.2 Stand-ins for missing inputs

| Missing input | Stand-in used until it arrives |
|---|---|
| Logo, brand colours | Logo file and colour values sampled from the live site |
| Photos | The 97 portfolio images from the live site, re-uploaded with real alt text |
| Buildertrend lead form embed | Native quote form (5.3) |
| Buildertrend client portal URL | "Client Login" link hidden while the URL is empty |
| Paycom URL | The Paycom iframe URL from the current `/career` page |
| Buildertrend Jobs export | `data/jobs.sample.csv` built from section 14.4; importer tested against a synthetic file shaped like a Buildertrend export |
| My Maps KML | Skipped; KML import path is built and tested with a fixture |
| Licences, insurance, bonding | Trust block hidden (fewer than 2 confirmed items) |
| Final 2025 stats | 2025 labelled "year to date" |
| Locations for #377, #408, ABR-14 | Gallery-style case studies with no location facts and no map marker |
| Oak Grove and Manteno photos | Case studies publish with facts and story only; photo blocks hidden |

### 5.3 Quote form
- **Default: the native multi-step form** from section 7 of the brief (Server Action, Zod, Turnstile). Reason: no embed code exists yet, and Buildertrend's form is expected to be a frame that can only be restyled through Buildertrend's own settings.
- Each submission: saves to `quoteRequests` in Payload, emails `QUOTE_NOTIFY_EMAIL` through Resend, fires GA4 `generate_lead`, and redirects to `/get-a-quote/thank-you`.
- A submission counts as received only if **the Payload save succeeds**. If the email fails, the request is still saved and flagged, and the visitor still sees the thank-you page. If the save fails, the visitor sees an error with the phone number.
- `sentToBuildertrend` starts false. CFC staff tick it after entering the lead by hand. The admin list of `quoteRequests` defaults to unticked ones.
- **Swap rule:** if the embed code arrives before day 8, test it at 375px and 1440px. It replaces the native form only if it matches the site's look and works by thumb. Otherwise the native form stays and the Buildertrend hand-off is recorded in `POST_LAUNCH.md`.
- This means the brief's acceptance line "a test quote appears as a Lead Opportunity in Buildertrend" may not be met at launch. That is an accepted risk, listed in section 8.

### 5.4 Job map
- Tiles: a free, keyless vector-tile style (OpenFreeMap is the first candidate), set through `NEXT_PUBLIC_MAP_STYLE_URL`. Builder verifies terms and uptime before committing.
- Zip centroids: bundled from the US Census ZCTA gazetteer file.
- **Privacy pipeline:** the importer reads the street address only in memory to derive city, state and zip. It never writes it to Payload, to logs, or to disk. An export uploaded through the admin view is parsed in memory and discarded, never stored in Blob. `/api/jobs.geojson` builds each feature from an explicit list of allowed fields. A test asserts that no address-like field appears in the collection schema or the GeoJSON output.
- Jobs sharing the same coordinates render as one marker with a count badge. The counter always equals the number of jobs in the filtered set, not the number of markers.
- Fewer than 10 published jobs: the list view and state names show instead of the map, as the brief's table requires. With only the sample data, this is the state the map launches in unless the real export arrives.

- **What a job is:** one Buildertrend job is one `jobs` record and counts as one in the counter. This is the same unit as "Completed projects" in the stats band (221 in 2024, 177 in 2025). `homes` is the number of homes within that job.
- **Service types:** the six stored values in section 6 of the brief are canonical. The legend shows five groups: `home-set` and `infill` share one colour and the label "Home set / infill". Service-page filters: Renovation → `renovation`; Home Inventory → `home-set`, `infill`, `skirting-decks`; Infrastructure → `infrastructure`, `storm-response`. The quote form's service list is separate and is not mapped to these.
- **Sample jobs:** one row per project in section 14.4 that has a known city. Their coordinates are hand-entered city centres in `data/community-locations.csv`. ACS Communities and projects #377, #408 and ABR-14 get no job row until CFC supplies a location.

### 5.5 Running without accounts or keys
- No `BLOB_READ_WRITE_TOKEN`: Payload stores media on local disk. No `DATABASE_URL` for a hosted database: a local Postgres.
- Turnstile: skipped in development when keys are absent. In production, missing keys make the form fail closed with the phone number shown.
- If no preview URL exists by day 3, sign-off happens from screenshots at 375 and 1440px. A preview URL is still required before day 9.

### 5.6 Assets, careers link and stored requests
- Assets come from the live site through a repeatable script (`scripts/fetch-live-assets.ts`), not by hand. Alt text is written by looking at each photo. Approving this document confirms CFC is content with its own public site being the source.
- Paycom: the full URL is read from the live `/career` page. Both roles use the one `PAYCOM_JOBS_URL` until CFC supplies per-role links.
- `quoteRequests` are visible to admins only and are not deleted automatically at launch. A retention period is a `POST_LAUNCH.md` item for CFC to decide.

### 5.7 Content rules
- Every section component takes its data and returns nothing when the data is empty. This is one shared pattern, tested once per component, so "hidden when empty" cannot be forgotten page by page.
- Process steps are drafted from section 14.2 into the CMS with a `confirmed` flag, and hidden until CFC confirms them.
- FAQ sections stay hidden until CFC supplies questions.
- Insights is built and seeded with three drafts, and hidden from the nav and footer until three are published.
- Reviews is titled "What community owners say". "Trusted Nationwide" is not used.
- The Infrastructure page uses Manteno as its proof until CFC supplies an infrastructure case study.

### 5.8 Testing
- Unit tests (Vitest): the import pipeline, type mapping, geocoding, the privacy rule, the GeoJSON field list, form validation, hide-when-empty.
- Browser tests (Playwright): all 14 redirect variants, the five service-finder paths, the quote flow, map filters and list view, phone and email links.
- Screenshots of every page at 375, 768 and 1440px for the day-9 design QA.
- Lighthouse and axe on every route template.

## 6. Design process and required skills

Design comes before pages, as section 9 of the brief requires: tokens, then a fully designed Home page and one service page for CFC sign-off on day 3.

**All UI work uses these five skills. This is a standing requirement from Piyush.**
- `ui-ux-pro-max`
- `audit-suite:web-design-guidelines`
- `impeccable`
- `audit-suite:emil-design-engineering`
- `audit-suite:make-interfaces-feel-better`

How they apply:
- **Before writing any UI code**, the builder loads all five.
- **Any delegated UI task** names all five in its dispatch prompt and tells the builder to invoke them.
- **Before any UI is called done**, it is reviewed against `audit-suite:web-design-guidelines`.
- Every UI task in the implementation plan carries these three lines, so they survive hand-offs.

Tasks that touch no UI (collections, seed, import script, redirects, API routes) do not need them.

## 7. Things only Piyush or CFC can do

- Create or grant access to: a GitHub repo, a Vercel project, a Postgres database (Neon or Vercel Postgres), Vercel Blob, Resend (with the sending domain verified), Cloudflare Turnstile, GA4 and Search Console.
- Authorise the Vercel connection in Claude Code, if deploys are to be run from here.
- Name the CFC approver for the day-3 and day-9 reviews.
- Supply the section 14.8 items.
- Point the domain at Vercel on day 10.

## 8. Risks

| Risk | Effect | Handling |
|---|---|---|
| Buildertrend embed never arrives or cannot be styled | Leads reach CFC by email and admin only; hand entry into Buildertrend | Native form is the default; hand-off tracked in `POST_LAUNCH.md` |
| Jobs export does not arrive | Map launches as a list of states, not a map of 400 markers | Importer is ready; one upload fixes it after launch |
| No real infrastructure photo exists on the current site | The brief blocks publishing a hero without a real photo, and bans stock photos | Ask CFC first. If none by day 4, use the closest real job photo and flag it at the day-9 review |
| No service accounts by day 1 | No preview URL; day-3 sign-off is blocked | Build locally against a local Postgres until accounts exist |
| Some "before" portfolio photos are screenshots | Poor quality in sliders | Use the best pairs only; ask CFC for originals |
| Resend domain not verified | Quote emails fail | Requests still save to Payload; flagged in admin |

## 9. Left to the builder

- Exact folder layout inside the Next.js app, component internals, and naming.
- Font choice and exact token values, decided on day 3 with the five skills and confirmed at sign-off.
- Which portfolio photos become which heroes and before/after pairs.
- Clustering thresholds, marker styling and the static map placeholder.
- The wording of new meta descriptions marked `TODO` in section 14.7 of the brief (written from section 14 copy only).
- How the implementation plan is split. Expected: one plan file per phase, following the brief's days.
