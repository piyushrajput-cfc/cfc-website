# Community First Construction — Website Rebuild: Build Plan for Claude Code

> Hand this file to Claude Code as the project brief. Build a new marketing site for Community First Construction (CFC) to replace https://communityfirstconstruction.com/. Target: launch in **10 working days**.
>
> **Quality bar: this site is CFC's main sales channel.** Community owners judge CFC by it before they call, so the UI, the UX and how clearly the services are shown come first. Keep the *technology* simple and boring so the effort goes into design, content and polish. If time runs short, cut scope (move it to `POST_LAUNCH.md`), never polish. A page that looks like a generic template is a failed page.
>
> Section 14 holds the **real content extracted from every page of the current site on 11 Dec 2026**. Seed the CMS from it. Do not invent copy, numbers, names or projects beyond it. Mark gaps with `TODO(CFC):`.

---

## 1. Context

- **Company:** Community First Construction (CFC), Knoxville, TN. A national real estate and construction partner. Renovates, sources, sets and services manufactured homes, and builds and repairs infrastructure for manufactured-housing communities across the continental US. It has a sister organisation (unnamed on the site) where its leadership started.
- **Primary audience:** manufactured-home community (park) owners, operators and multi-site investors with vacant or ageing park-owned homes and empty lots.
- **Secondary audiences:** job seekers (renovation specialists, repair technicians), partners and suppliers.
- **Main goal:** more qualified quote requests. Every page leads to **Get a Quote**.
- **Tagline:** "We Renovate Homes". **Purpose:** "Transforming Homes. Elevating Communities. Building Value."
- **Contact details (use exactly these):**
  - Address: 9111 Cross Park Drive, Suite D243, Knoxville, TN 37923
  - Phone: (865) 210-8012 → `tel:+18652108012`
  - Email: contact@communityfirstconstruction.com
  - LinkedIn: https://www.linkedin.com/company/community-first-construction/
- **Bugs on the current site, do not repeat them:**
  - **The home page quote form still sends leads to Contractor Foreman, which CFC no longer uses.** New enquiries may be going unseen.
  - The phone link points to `tel:+11234567890`.
  - A footer email links to `mailto:info@communityfirst.com` with empty link text.
  - Gallery and portfolio images have empty or generic ("Before"/"After") alt text.
  - The Home Inventory page intro is copied from the Infrastructure page.
  - The CEO bio ends with a stray `”`.
  - The News page shows duplicate LinkedIn posts.
  - "Trusted Nationwide" in the testimonials page title is backed by only one testimonial.

## 2. Existing tools CFC already uses (integrate, don't replace)

| Tool | Used for today | In the new site |
|---|---|---|
| **Buildertrend** (CFC's current system; the old site's form still points to Contractor Foreman, which is retired) | Project management, client portal, sales leads and the jobs list. Each Buildertrend job has an address (zip required) and a project Type. | **1) Leads:** every quote request must become a Buildertrend *Lead Opportunity*. Use Buildertrend's **Lead Contact Form** (Sales → Lead Opportunities → website contact form): embed it on `/get-a-quote`, styled to match, and keep a Resend email copy. Only build a native form if Buildertrend's form can't be styled acceptably *and* a supported way to post into Buildertrend exists. `TODO(CFC):` supply the form embed code. **2) Jobs:** the project map's data comes from a **Buildertrend Jobs List export** (section 5). **3) Client portal:** add a "Client Login" link in the header and footer to CFC's Buildertrend client portal. `TODO(CFC):` portal URL. Remove every Contractor Foreman reference. |
| **Paycom** | Job listings and applications (`paycomonline.net/v4/ats/...` iframe on /career). | Careers page links or embeds Paycom for applying. **No custom apply form** (less work, one system of record). |
| **YouTube** | Video testimonial, ID `qsTQRAIQbuU`. | Embed it lite (facade) on Reviews and Home. |
| **Google My Maps** | "CFC Service Areas" map (owner: Fletcher Alexander) embedded on /home-renovation-services, with pins across KY, TN, NC, SC, GA and AL. | Replaced by the native project map. Export the map's KML from My Maps as the first seed for `jobs` (section 5). |
| **LinkedIn** | News page is a LinkedIn feed. | Insights articles live in the CMS. Link to LinkedIn in the header and footer. |

## 3. Tech stack

| Concern | Choice |
|---|---|
| Framework | Next.js (latest stable), App Router, TypeScript, React Server Components |
| Styling | Tailwind CSS |
| CMS | Payload CMS 3, installed **inside the same Next.js app** (admin at `/admin`) |
| Database | Postgres (`@payloadcms/db-postgres`). Neon or Vercel Postgres |
| Media | Vercel Blob (`@payloadcms/storage-vercel-blob`) |
| Hosting | Vercel |
| Map | MapLibre GL JS + free vector tiles; MapLibre's built-in GeoJSON clustering |
| Forms | Buildertrend Lead Contact Form embed for quotes (creates a Lead Opportunity) + Resend email copy; Server Actions + Zod + Turnstile only if a native form is needed |
| Analytics | GA4 (`@next/third-parties`) + Google Search Console |
| Images / fonts | `next/image`, `next/font` |

Keep dependencies minimal. Build simple Tailwind components; no UI kit.

## 4. Sitemap, routes and redirects

```
/                                   Home
/services                           Services overview
/services/renovation                Renovation of existing homes
/services/home-inventory            Home Inventory and Infill (source, transport, set, connect)
/services/infrastructure            Infrastructure (water, sewer/septic, demolition, solar lighting, storm response)
/projects                           Project map + case studies
/projects/[slug]                    Case study
/about                              Team, values, how we work, why CFC
/reviews                            Testimonials
/careers                            Roles + apply via Paycom
/insights                           Articles (replaces /news)
/insights/[slug]                    Article
/get-a-quote                        Quote form + contact details + office map
/get-a-quote/thank-you              Confirmation
/admin                              Payload admin
```

301 redirects in `next.config` (handle both trailing-slash and non-slash variants):

| Old URL | New URL |
|---|---|
| `/home-renovation-services` | `/services` |
| `/home-renovation-services/infrastructure` | `/services/infrastructure` |
| `/home-renovation-services/home-inventory` | `/services/home-inventory` |
| `/portfolio` | `/projects` |
| `/testimonials` | `/reviews` |
| `/career` | `/careers` |
| `/news` | `/insights` |

## 5. Project map (key feature)

**Requirement:** an interactive map with **a marker for every job CFC has worked on**, so a visitor sees the company's full footprint at a glance. It replaces the Google My Maps "CFC Service Areas" embed on the current site.

**Where it appears**
- **Home page:** a full-width interactive map section ("Where we've worked") between the stats band and the case studies, with every job marker visible.
- **`/projects`:** the full map with filters, above the case-study grid.
- **`/services/*`:** the same map, pre-filtered to that service's job types.

**Markers**
- One marker per job. Markers are colour-coded by service type (renovation, home set/infill, infrastructure, skirting/decks, storm response), with a legend.
- Several jobs at the same community sit at one location. Show a single marker with a count badge ("12 jobs") that opens a list of those jobs.
- When zoomed out to the whole US, nearby markers may merge into numbered clusters so the map stays readable. Zooming in or clicking a cluster splits them back into individual markers. The total count of jobs shown always matches the counter.
- Clicking a marker opens a card: community name or "Private community", city and state, service, number of homes, completion month and year, a thumbnail if any, and a link to the case study if there is one.

**Controls**
- Filters: year, service type, state, plus a "Reset" button.
- A live counter ("398 jobs across 7 states") updates with the filters.
- A "List view" toggle shows a sortable table of the same filtered jobs (for accessibility and SEO).
- Default view fits all markers. The map is keyboard operable.

**Privacy rule:** never plot a resident's street address. Buildertrend job addresses can be a specific home. Geocode to the **community** (the community name or entrance) or, if that's unknown, the **zip-code centroid**. The street address is never stored in Payload or sent to the browser.

**Performance:** render the map client-side only and lazy-load it when it scrolls into view. Before that, show a static image placeholder of the US with the markers so there's no layout shift. Serve the GeoJSON from a cached route (`/api/jobs.geojson`) that revalidates when a job is published.

**Data source: Buildertrend**
- CFC exports the **Jobs List from Buildertrend** to Excel/CSV, including job name, address, zip, project Type, status and dates. `scripts/import-jobs.ts` reads that export (`data/buildertrend-jobs.xlsx` or `.csv`) and:
  1. Keeps only completed or closed jobs (map the Buildertrend status column; make the mapping configurable).
  2. Maps the Buildertrend project **Type** to a website `serviceType` via `data/type-map.json`. Unmapped types are logged, not dropped silently.
  3. Derives community name, city, state and zip, and **drops the street address**.
  4. Geocodes offline by zip (bundled US zip-centroid dataset). Optional community-level coordinates come from `data/community-locations.csv`.
  5. Upserts into Payload `jobs`, keyed on the Buildertrend job ID, so re-running the import is safe.
- **Updates:** CFC re-exports from Buildertrend and an admin uploads the file in a small Payload admin view ("Import jobs from Buildertrend"), or runs the script. Editors can also add or hide a single job by hand. A live Buildertrend API sync is post-launch only, and only if Buildertrend's API access allows it.
- **Fallbacks** until the export arrives: the KML export from the existing Google My Maps (`data/service-areas.kml`) and `data/jobs.sample.csv` (built from the projects in 14.4). Expect 400+ jobs (221 projects in 2024, 177 in 2025).

## 6. Payload collections and globals

- **pages**: title, slug, hero fields, rich-text blocks, SEO
- **services**: title, slug, tagline, summary, items (array: heading, body), related case studies, CTA label, SEO
- **caseStudies**: title, slug, client (optional), city, state, communityType, scope, homes, start/end, beforeAfterPairs (array of before + after + caption), gallery, clientQuote, relatedServices, featured, SEO
- **jobs**: jobId, communityName, showName, city, state, lat, lng, serviceType (renovation, home-set, infill, infrastructure, skirting-decks, storm-response), homes, completionMonth, photo, caseStudy, published
- **testimonials**: name, title, company, quote (rich text), youtubeId, featured
- **team**: name, role, bio, photo, order
- **roles**: title, summary, paycomUrl, active
- **articles**: title, slug, excerpt, body, coverImage, publishedAt, sourceLinkedInUrl, SEO
- **quoteRequests**: only if a native form is built: form fields + createdAt + sentToBuildertrend (bool) (admin only)
- **media**: uploads, **alt text required**
- **Global `siteSettings`**: phone, email, address, LinkedIn, tagline, purpose, stats (array: label, 2024, 2025), whyCfc (array), values (array: name, line), trust items (`TODO(CFC):` licenses, insurance, bonding), buildertrendLeadFormEmbed, buildertrendPortalUrl

Roles: `admin` and `editor` (content only; editors can't see quoteRequests).

## 7. Page specs

Global: header (logo, nav, phone, "Get a Quote"), footer (contact details, quick links, LinkedIn, copyright), and a sticky **Call / Quote** bar on mobile.

- **Home:**
  - Hero: "We Renovate Homes" plus subline (14.1) and two buttons: Get a Quote, See Our Projects.
  - Why CFC: 3 cards (14.1).
  - **"What do you need?" service finder** (see "Showing the services" below), then the 3 service cards.
  - Stats band (14.1).
  - **Job map** with a marker for every job (section 5).
  - Featured case studies: Oak Grove, ACS Communities, Manteno.
  - Testimonial: Nick Najjar, with the video.
  - Crew callout: "over 20 construction workers…".
  - Values strip, then a final call to action.
- **Services overview + 3 service pages:** CMS-driven, using the copy in 14.2 and the structure in "Showing the services" below.
- **Projects:** the map at the top, then a case-study grid.
- **Case study:** location, client, scope, number of homes, timeline, before/after slider, gallery, quote, call to action.
- **About:** purpose, team (14.3), values (14.1), Why CFC, the MHI 2025 conference attendance as an industry note, and licenses and insurance (`TODO(CFC)`).
- **Reviews:** the Nick Najjar quote and video. Title "What community owners say". Drop "Trusted Nationwide" until there are 3 or more testimonials.
- **Careers:** copy in 14.5, the two roles, and an "Apply on Paycom" button per role plus a "View all positions" link. No native apply form.
- **Insights:** seed with the 3 articles named in 14.6 as drafts (titles only, `TODO(CFC)` for body, or import the body if CFC sends it). Can stay hidden from the nav until 3 are published.
- **Get a Quote:** multi-step form.
  1. Community name, city, state.
  2. Services needed (renovation, sourcing/set, infrastructure, skirting/decks, storm response, other), number of homes or lots, timeline.
  3. Name, role, email, phone, notes, Turnstile.
  - Default build: embed the **Buildertrend Lead Contact Form** (section 2) for these fields, styled to match the site. Every submission creates a Lead Opportunity in Buildertrend. Also send an email copy to contact@communityfirstconstruction.com, fire GA4 `generate_lead`, and show the thank-you page ("We'll reply within one business day").

### Showing the services (the core of the site)

A community owner arrives with a problem, not a service name. The site must get them from their problem to the right service and to proof in two clicks.

- **Navigation:** "Services" opens a menu panel listing the 3 services, each with its sub-services (from 14.2) as links to anchors on the service page. On mobile it is an expandable list. No one should have to open a page to learn what CFC does.
- **Service finder (Home, and top of `/services`):** four to five problem cards, each one sentence in the owner's words, linking to the matching service section:
  - "I have vacant lots to fill" → Home Inventory
  - "I have vacant or ageing homes to fix up" → Renovation
  - "My water, sewer or drainage is failing" → Infrastructure
  - "A storm damaged my community" → Infrastructure, storm response
  - "I need skirting, decks or steps" → Home Inventory, skirting and decks
- **Services overview (`/services`):** one large card per service with a real job photo, the tagline, a one-line outcome, the full list of sub-services, and a link. All sub-services are visible on this page without clicking.
- **Each service page, in this order:**
  1. Hero: outcome headline (e.g. "Fill your vacant lots with move-in-ready homes"), one-line summary, a real photo, "Get a Quote" and "Call" buttons.
  2. "What's included": a grid with one card per sub-service (icon, heading, 2–3 line description from 14.2), each with an anchor ID.
  3. "How it works": 4–6 numbered steps for that service (`TODO(CFC):` confirm steps; draft from 14.2).
  4. Proof: one headline number (from 14.1 or a case study), one before/after slider, and the most relevant case study card. Renovation → ACS Communities; Home Inventory → Oak Grove; Infrastructure → `TODO(CFC)` case study, use Manteno until then.
  5. The job map, filtered to this service.
  6. "Why CFC" strip (pricing, flexible standards, transparency via the client portal).
  7. FAQ accordion (`TODO(CFC)`; hide the section if empty, never show placeholders).
  8. Closing call to action with the phone number.
- **Cross-links:** each service page ends with cards for the other two services. Each case study links back to its services.
- **Copy rules:** lead with the owner's outcome, then the method. Short sentences. No filler such as "we are committed to excellence". Every claim sits next to a number, photo or quote.

### How every section shows its data

Rule for all sections: real data only (section 14 or the CMS), shown in the format below, with the listed fallback. A section with no data is hidden, never shown empty or with placeholder text. Numbers use thousands separators and a label that says what they count and for which year.

| Section | Data shown | How it is displayed | Source | If data is missing |
|---|---|---|---|---|
| Hero (every page) | Headline, one-line summary, photo, 2 buttons | Text left, photo right on desktop; stacked on mobile; text never over a busy part of the photo | pages / services | Never missing; block publish without a photo |
| Service finder | 5 owner problems → service | Card grid: 5 across desktop, 2 across tablet, 1 on mobile; whole card is the link | siteSettings | Fixed content |
| Service cards | 3 services, tagline, sub-service list | Equal-height cards with photo, tagline, bulleted sub-services, link | services | Hide a service only if unpublished |
| Stats band | Home renovations, home sets, completed projects for 2024 and 2025 (14.1) | Dark band; one large number per metric for the latest full year, with a small year toggle or the earlier year beneath; the label says "Completed projects, 2024" | siteSettings.stats | Show only years with confirmed figures; mark 2025 "year to date" until CFC confirms |
| Job map | Every completed job | Markers, legend, filters, counter, list view (section 5) | jobs | With fewer than 10 jobs loaded, show the list view and state names instead of a near-empty map |
| Why CFC | 3 reasons (14.1) | 3 columns, icon + heading + 2 lines | siteSettings.whyCfc | Fixed content |
| Featured case studies | 3 case studies: photo, client, location, homes, timeline, result | Cards with a photo and a row of 3 key facts (e.g. "40+ homes · 18 months · Albany, GA") | caseStudies (featured) | Show only facts that exist; never "N/A" |
| Case study page | Facts panel, story, before/after pairs, gallery, quote | Sticky facts panel on desktop (client, location, service, homes, timeline, result); sliders for pairs; captioned gallery grid | caseStudies | Omit any fact row that is empty; hide the slider block if there are no pairs |
| Sub-service grid | Each sub-service heading + description (14.2) | 2–3 column card grid with icons; anchor per card | services.items | Never missing |
| Process steps | Numbered steps | Horizontal numbered timeline on desktop, vertical on mobile | services | Hide until CFC confirms steps |
| Testimonial | Quote, name, title, company, video | Large pull quote (shortened to the strongest 2–3 sentences, full text on Reviews), attribution, video thumbnail that loads YouTube on click | testimonials | Hide the video button if there is no video |
| Team | Photo, name, role, bio (14.3) | 3 cards, consistent photo crop | team | Initials avatar only if CFC cannot supply a photo |
| Values | 6 values with their one-liners (14.1) | 3×2 grid desktop, 1 column mobile | siteSettings.values | Fixed content |
| Trust block | Licences, insurance and bonding, states served, years of experience, crew size ("20+ travelling crew") | Row of badges with short labels | siteSettings.trust | Show only confirmed items; hide the row if fewer than 2 |
| Careers roles | Role title, summary, apply link | List rows with an "Apply on Paycom" button | roles | If no active roles: "No open roles right now" plus the Paycom link |
| Insights list | Title, date, excerpt, cover | Card grid, newest first | articles | Hide the nav item and section until 3 are published |
| Contact block | Phone, email, address, office map | Tap-to-call and tap-to-email links; address links to directions | siteSettings | Never missing |
| Footer | Services with sub-links, company links, contact, LinkedIn, Client Login | 4 columns desktop, accordions on mobile | siteSettings | Never missing |

## 8. SEO, analytics, accessibility

- Metadata API: a unique title and description per route. Reuse the current meta descriptions where they exist (14.7).
- `app/sitemap.ts`, `app/robots.ts`.
- JSON-LD: `Organization` + `LocalBusiness` (Knoxville), `Service` per service page, `BreadcrumbList`, and `VideoObject` for the testimonial.
- GA4 events: `generate_lead`, `click_to_call`, `click_email`, `apply_click` (Paycom outbound).
- WCAG 2.2 AA: alt text required, focus states, labelled fields, contrast, list view for the map, `prefers-reduced-motion`.
- Lighthouse mobile scores: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95.

## 9. Design and UX standard

**Process (do not skip):** design before building pages. On day 3 produce the design tokens and a fully designed Home page and one service page on the preview URL, at mobile and desktop widths, and get CFC's sign-off before building the rest. If a frontend design skill is available to Claude Code, load it before writing any UI.

**Look**
- Brand cue from the current site: orange accent, dark charcoal, white body. Sample exact values from the logo and live CSS (`TODO(CFC):` confirm). Orange is for calls to action and key highlights only, so it keeps its pull.
- Practical, confident, trades-professional. Real job-site and before/after photos carry the design; no stock photos, no decorative illustrations, no gradients or glass effects.
- Typography: one strong sans-serif for headings and one highly readable body face via `next/font`. Body text at least 17px on mobile with comfortable line height. A defined type scale (6 sizes) used everywhere.
- Layout: 8px spacing scale, generous white space, max text width about 70 characters, a consistent 12-column grid on desktop. Sections alternate white and light-grey backgrounds, with one dark charcoal band for stats.
- Photos: consistent aspect ratios per component, cropped on the subject, compressed, never stretched. Every hero has a real photo.

**UX**
- Every page answers in the first screen: what CFC does, for whom, and what to do next.
- One primary action per screen ("Get a Quote"). The phone number is always one tap away: in the header on desktop and in the sticky bottom bar on mobile.
- Mobile first. Design and test at 375px before desktop. Tap targets at least 44px. No horizontal scrolling. Menus, the map, sliders and the form must all work with a thumb.
- Before/after slider: draggable handle, works by touch and keyboard, labelled "Before" and "After".
- Stats: large numbers that count up once when scrolled into view (respecting reduced-motion).
- Motion: subtle only (fade/slide on entry, hover states on cards and buttons, 150–250ms). Nothing that delays content.
- Every interactive element has hover, focus, active and disabled states. Forms show inline validation, a loading state and a clear success state.
- Empty and missing content: hide a section rather than show a placeholder. No "Lorem ipsum", no visible `TODO` on the live site.
- Trust near every call to action: a stat, the testimonial quote, or licence and insurance badges.
- **Quote form UX:** on day 1, test how far Buildertrend's Lead Contact Form can be styled. If it can match the site, embed it. If it looks foreign or breaks on mobile, build the native multi-step form in section 7 instead, email each request to CFC, save it in Payload, and record `TODO(CFC):` how requests get into Buildertrend. A poor-looking form on the most important page is not acceptable.

**Components:** Button, Card, StatBand, ProblemCard, ServiceCard, SubServiceGrid, ProcessSteps, CaseStudyCard, BeforeAfterSlider, TestimonialCard, LiteYouTube, Accordion, ServicesMenu, StickyMobileCTA, JobMap, QuoteForm, Header, Footer.

**Design QA (day 9):** take screenshots of every page at 375, 768 and 1440px and review each for alignment, spacing consistency, text wrapping, image cropping, contrast and broken states. Fix everything found before launch.

## 10. Environment variables

```
DATABASE_URL=
PAYLOAD_SECRET=
BLOB_READ_WRITE_TOKEN=
RESEND_API_KEY=
QUOTE_NOTIFY_EMAIL=contact@communityfirstconstruction.com
BUILDERTREND_LEAD_FORM_URL=
BUILDERTREND_PORTAL_URL=
TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
NEXT_PUBLIC_GA_ID=
NEXT_PUBLIC_SITE_URL=https://communityfirstconstruction.com
NEXT_PUBLIC_MAP_STYLE_URL=
PAYCOM_JOBS_URL=
```

## 11. Day-by-day build order (10 working days)

- [ ] **Day 1:** Scaffold Next.js + Payload + Postgres + Blob + Tailwind. Deploy a preview to Vercel. Add `.env.example` and a README.
- [ ] **Day 2:** Collections and globals. Write `scripts/seed.ts` using the content in section 14. Add redirects.
- [ ] **Day 3:** Design tokens, core components, header with services menu, footer, sticky mobile bar. Fully designed Home page and one service page, mobile and desktop. *(CFC design sign-off.)*
- [ ] **Day 4:** Apply design feedback. Services overview, service finder and the other 2 service pages.
- [ ] **Day 5:** About and Reviews (lite YouTube).
- [ ] **Day 6:** Careers (Paycom links), case study template, and the 3 seeded case studies (14.4). Download and re-upload portfolio photos with real alt text.
- [ ] **Day 7:** Job map: Buildertrend jobs import (+ KML/sample fallback), privacy geocoding, GeoJSON route, markers by service, count badges, filters, counter, list view. Place it on Home, Projects and service pages.
- [ ] **Day 8:** Quote page with the Buildertrend Lead Contact Form, email copy and thank-you page; Client Login link. GA4, metadata, JSON-LD, sitemap.
- [ ] **Day 9:** Design QA at 375/768/1440px (section 9), Lighthouse and axe checks, link and redirect tests. *(CFC review 2.)* Write `EDITOR_GUIDE.md`.
- [ ] **Day 10:** Production env vars, domain to Vercel, launch. Smoke test. Submit the sitemap.

## 12. Acceptance criteria

- [ ] All routes render, and every old URL returns a 301 to its new URL.
- [ ] The phone link is `tel:+18652108012` everywhere, and email links show visible text.
- [ ] A test quote appears as a Lead Opportunity in Buildertrend, sends an email copy, fires `generate_lead`, and lands on the thank-you page.
- [ ] The map shows a marker for every completed job from the Buildertrend export (count matches the export). Filters, counter and list view work, and no street address reaches Payload or the browser.
- [ ] Editors can add a job, case study, testimonial, role or article without a deploy.
- [ ] From the Home page, a visitor can reach the right service for each of the five problems in the service finder in one click, and see every sub-service without opening more than one page.
- [ ] Every service page follows the 8-part structure in section 7, with real photos and at least one piece of proof.
- [ ] Design QA screenshots at 375, 768 and 1440px show no layout, spacing, cropping or contrast defects, and no placeholder text.
- [ ] Every section matches the "How every section shows its data" table: correct data, correct format, and hidden when its data is missing.
- [ ] Every image has meaningful alt text, and none of the copy bugs in section 1 survive.
- [ ] Lighthouse targets in section 8 are met.
- [ ] `README.md`, `.env.example`, `EDITOR_GUIDE.md` and `POST_LAUNCH.md` exist.

## 13. Out of scope for launch → `POST_LAUNCH.md`

More case studies and testimonials, full Insights articles, service-by-location SEO pages, a brand refresh beyond tokens, quote-form A/B tests, and a native careers form (Paycom stays).

---

## 14. Content inventory (extracted from the live site, 11 Dec 2026)

### 14.1 Home page

- **Hero:** "We Renovate Homes". Subline: "At Community First Construction, we provide manufactured home renovation services across the USA, helping communities upgrade, infill, and restore manufactured housing with quality and care."
- **Why CFC** ("Community First Construction provides manufactured housing renovation services throughout the continental US."):
  - **Competitive Pricing:** materials bought in bulk from preferred suppliers. In most cases the crew stays in one of the vacant units during the project, which cuts lodging costs and passes the savings to the client.
  - **Flexible Standards:** from a simple, basic renovation to high-end materials and finishes, matched to the client's standards.
  - **Professionalism & Transparency:** communication throughout, plus a link to the project-management system (now Buildertrend's client portal) with real-time photos and status.
- **Bonus service:** depending on location, sourcing, transport and installation of new and used mobile homes. (In the new site this is part of the Home Inventory service, not a side note.)
- **Stats** ("Our Impact in Numbers"):

  | Metric | 2024 | 2025 |
  |---|---|---|
  | Home renovations | 102 | 99 |
  | Home sets | 119 | 78 |
  | Completed projects | 221 | 177 |

  `TODO(CFC):` 2025 figures are year-to-date on the current site. Confirm the final 2025 numbers and add 2026.
- **Crew callout:** "Do you have vacant inventory that needs fixing up? We have over 20 construction workers that travel throughout the continental US working on refurbishing manufactured homes to get them move-in ready."
- **Values:**
  - Integrity: "Honesty at all costs."
  - Servant Leadership: "Service > Self."
  - Best Shot Attitude: "You can't always be the best, but you can always give it your best shot."
  - Grit: "Git 'er done."
  - Extreme Ownership: "What if it was your company?"
  - Abundance Mentality: "Creating value for others."
- **Contact call to action:** "Do you have vacant inventory you need renovated? Contact us!"

### 14.2 Services

- **Overview:** "Our Services – Your Success". CFC helps manufactured housing communities thrive, from infrastructure upgrades to full-scale home sourcing and setup, with quality, efficiency and transparency. Serves communities throughout the continental US.
- **Home Inventory** ("Source, Set, Renovate"): a dedicated team of Project Managers, in-house crews plus a network of reliable contractors for infill needs.
  - **Sourcing new and used inventory:** acquires new and pre-owned homes from trusted suppliers to fill vacant lots faster and more cost-effectively.
  - **Transport and set of homes:** placed, levelled and anchored to code, handled from permitting to final inspection.
  - **Utility connections and upgrades:** water, sewer, electrical and gas hookups.
  - **Renovation of existing inventory:** flooring, cabinetry and exterior work, at a basic or high-end finish level.
  - **Skirting, decks and steps installation.**
  - CTA: "Ready to fill your vacant lots?"
- **Renovation** (new standalone page, built from the renovation copy above plus the portfolio text): structural repairs, siding and roofing, flooring, painting, complete interior upgrades, and energy-efficiency improvements, from a single-unit makeover to a full-community renovation.
- **Infrastructure** ("Water, Sewer, Drainage & More"; also electrical and utility coordination):
  - **Water line repairs and installation:** new lines, upgrades, fast repairs, to code.
  - **Sewer line repairs and septic system design:** includes WWTP troubleshooting and site-specific septic design and installation.
  - **Demolition and site preparation:** homes, buildings and roadways, plus debris removal and grading.
  - **Solar street lighting.**
  - **Storm disaster response:** emergency repairs, debris removal and full restoration.
  - CTA: "Ready to build better infrastructure?"
  - Keep the outbound reference link to https://www.usa.gov/agencies/office-of-manufactured-housing-programs.

### 14.3 Team

- **Sam Hales, CEO and Founder:** Private Equity Real Estate fund manager with $360M+ AUM. 15 years of real estate and management experience in distressed asset workouts, land development, redevelopment, and single-family and mobile home communities.
- **Fletcher Alexander, Director of Operations:** 15+ years of project management in real estate, utility and urban planning. Started at CFC's sister organisation in 2020 as a Project Manager, then became Senior Project Manager at CFC. Promoted to Director of Operations in 2026.
- **Ryan Monroe, Senior Project Manager:** extensive residential construction experience. Moved exclusively into manufactured housing in 2022. Focus: utility/CAPEX projects, home acquisition and renovation.

### 14.4 Projects and case studies (seed data)

| Case study | Client / location | Facts from the site | Media |
|---|---|---|---|
| **Oak Grove Infill Project** (feature; CFC's longest-running project) | Oak Grove MHC, Albany, GA; partner SG Communities | Spring 2024 – Fall 2025 (18 months). Sourced and set used homes on 15 vacant lots, then renovated these plus 25+ existing vacant homes: 40+ homes in total, many 30–40 years old. Seven different CFC crews worked on site. | LinkedIn photos `TODO(CFC)` |
| **ACS Communities vacant-home turnaround** | ACS Communities (owner Nick Najjar); city `TODO(CFC)` | 7 vacant park-owned homes fully remodelled. Within a few months all 7 were occupied as tenant-owned homes, and the community reached 100% occupancy. Lead: Ryan Monroe. | Testimonial + YouTube `qsTQRAIQbuU` |
| **Blank Family Communities: skirting, decks and propane conversion** | Manteno, IL | About 1 week on site. Skirted 5 homes, built front and rear decks and steps, and converted gas appliances from natural gas to propane. | LinkedIn photos `TODO(CFC)` |
| Project #377 | Location `TODO(CFC)` | Renovation; 5 before/after pairs | Portfolio page |
| Project #408 | Location `TODO(CFC)` | Renovation; 5 before/after pairs + 3 extra photos | Portfolio page |
| Reno-ABR-14 | Location `TODO(CFC)` | Renovation; 7 before/after pairs + 9 extra photos (some "before" images are screenshots; ask for originals) | Portfolio page |

Launch the first three as full case studies. Use #377, #408 and ABR-14 as gallery-style case studies until CFC supplies locations. Download the 97 portfolio images and re-upload them to Payload with descriptive alt text (e.g. "Kitchen of Project #408 after renovation with new cabinets and flooring").

**Seed map states** (from the My Maps embed and the projects above): Kentucky, Tennessee, North Carolina, South Carolina, Georgia, Alabama and Illinois. Exact markers come from the Buildertrend Jobs List export.

### 14.5 Careers

- **Intro:** CFC is a national real estate and construction partner that revitalises growth-market properties into communities residents are proud of, guided by its Core Focus. It is especially seeking **Home Renovation Specialists**: craftspeople who take pride in quality work and understand manufactured housing.
- **Offer:** excellent pay, competitive benefits, and **per diem** for team members who travel outside the daily hub.
- **Open roles:** Mobile Home Repair Technician; Home Renovation Specialist. Apply through Paycom (`PAYCOM_JOBS_URL`).

### 14.6 Insights / news (seed)

- **Articles referenced on LinkedIn** (create as drafts; `TODO(CFC):` full text):
  - "Top 5 Mistakes Mobile Home Communities Make During Renovations"
  - A 3-step winter defense plan: underbelly and skirting protection
  - How to renovate a mobile home park step by step (budgeting, infrastructure upgrades, marketing the improved community)
- **News items** (use for About or case studies, not as articles):
  - Fletcher Alexander promoted to Director of Operations (2026).
  - The team attended the Manufactured Housing Institute conference, Orlando, FL, 2025 (keynote: HUD Secretary Scott Turner).
  - Oak Grove and Manteno project posts (see 14.4).

### 14.7 Existing SEO metadata (reuse or improve)

| Page | Title | Meta description |
|---|---|---|
| Home | Manufactured Home Renovation Services \| Community First Construction | Community First Construction provides complete manufactured home renovation, infill, restoration services across the USA. Get started now! |
| Services | Home Renovation & Infrastructure Services | We provide manufactured home services, including infrastructure, water, sewer, drainage, sourcing, setup, and renovation across the USA. |
| Infrastructure | Infrastructure Solutions for Manufactured Housing Communities | `TODO` write new |
| Home Inventory | Manufactured Home Inventory Services | `TODO` write new |
| Portfolio → Projects | Manufactured Home Renovation Portfolio | Explore before-and-after manufactured home renovations by Community First Construction, transforming homes and communities across the U.S. |
| Testimonials → Reviews | (drop "Trusted Nationwide") | Read testimonials from owners who trust Community First Construction for quality renovations, reliable service, and lasting results. |
| Career, News | none today | `TODO` write new |

### 14.8 Still needed from CFC

| Item | Needed by |
|---|---|
| Domain, DNS and Google Business Profile access | Day 1 |
| Logo files and brand colours | Day 1 |
| Approver name | Day 1 |
| Buildertrend Lead Contact Form embed code and client portal URL | Day 3 |
| Paycom careers URL | Day 3 |
| KML export of "CFC Service Areas" (Google My Maps) | Day 3 |
| Buildertrend Jobs List export (all completed jobs: name, address, zip, Type, status, dates) + which Types map to which service | Day 3 |
| Licenses, insurance and bonding details | Day 3 |
| Locations for #377, #408 and ABR-14; original "before" photos; Oak Grove and Manteno photos | Day 3 |
| Final 2025 stats + 2026 to date | Day 3 |
