# CFC Website — Phase 2: Design System, Home and Services Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** A designed, content-driven Home page, Services overview and three service pages, with the header, footer and mobile call bar, published as a static preview on GitHub Pages for CFC's design sign-off.

**Architecture:** Server-rendered pages read content through one small data layer (`src/lib/cms.ts`) over Payload's Local API; every section component receives its data as props and renders nothing when that data is empty. Design tokens live in one Tailwind theme file and one written `DESIGN.md`; no UI kit. A separate build mode produces a static copy of the public pages (no admin, no API) for GitHub Pages.

**Tech Stack:** Next.js 16.5 App Router, Payload CMS 3.96 Local API, Tailwind CSS 4, `next/font`, `next/image`, Vitest + React Testing Library (jsdom), Playwright + `@axe-core/playwright`.

**Spec:** `docs/superpowers/specs/2026-12-12-cfc-website-design.md` (decisions) and `docs/BRIEF.md` (sections 7 and 9 for page and design rules, section 14 for content). Executors read both. Where they disagree, the spec wins.

**Covers:** days 3–4 of the brief's build order. Builds on branch `phase-1-foundation` once its final review is resolved.

## Global Constraints

- **UI skills (standing requirement from Piyush).** Every task in this plan except Task 2 is UI work. Before writing any UI code the implementer loads all five: `ui-ux-pro-max`, `audit-suite:web-design-guidelines`, `impeccable`, `audit-suite:emil-design-engineering`, `audit-suite:make-interfaces-feel-better`. Any delegated UI task names all five in its dispatch prompt. Before a UI task is called done it is reviewed against `audit-suite:web-design-guidelines`.
- **No invented copy.** Text comes from the CMS (seeded from `docs/BRIEF.md` section 14). A component never contains marketing copy of its own; fixed UI labels only ("Get a Quote", "Call", "Before", "After", "Menu", "See Our Projects", "Client Login", "Apply on Paycom").
- **Hidden when empty.** A section with no data returns `null`. Never a placeholder, "N/A", "Lorem ipsum" or visible `TODO`.
- **Look (brief section 9):** orange accent `#f6912b` for calls to action and key highlights only; charcoal `#221f1f`; white body; sections alternate white and light grey; one dark charcoal band for stats. Real job photos only: no stock photos, illustrations, gradients, glass effects or 3D.
- **Type and layout:** one heading sans and one body face via `next/font`; body text at least 17px on mobile; a 6-size type scale; 8px spacing scale; text width about 70 characters; 12-column grid on desktop.
- **UX:** mobile first, designed at 375px; tap targets at least 44px; no horizontal scrolling; one primary action per screen ("Get a Quote"); phone number one tap away (header on desktop, sticky bottom bar on mobile).
- **Motion:** subtle only, 150–250ms, nothing that delays content, all of it disabled under `prefers-reduced-motion`.
- **States:** every interactive element has hover, focus-visible, active and disabled states.
- **Accessibility:** WCAG 2.2 AA; all images have alt text from the CMS; orange on white must not be used for body-size text unless it passes 4.5:1 (darken the text shade if needed, keep `#f6912b` for fills).
- **Contact:** phone `(865) 210-8012` → `tel:+18652108012`; email `contact@communityfirstconstruction.com`; always read from `site-settings`, never hard-coded in components.
- **Images:** every image URL goes through `mediaUrl()` (Task 2); every internal link uses `next/link`. This is what lets the static preview work.
- **Privacy:** no street address other than CFC's own office. The two held photos (`hold: true` in `data/live-assets/manifest.json`) never appear.
- Commit after every task. End each commit message with `Co-Authored-By: Claude Fable 5.2 <noreply@anthropic.com>`.

## Review Focus

1. **Long or missing text:** a service with a 90-character title, an item with no description, a stat with no 2025 value. Cards stay aligned, nothing overflows at 375px, missing parts are simply absent. (Tasks 4, 5, 6)
2. **Keyboard and screen-reader use of the Services menu:** opens with Enter/Space, closes with Escape, focus returns to the button, never traps; the mobile list is reachable without a mouse. (Task 3)
3. **Reduced motion and no JavaScript:** stats show their final numbers, the before/after slider shows both images with labels, the menu links still work. (Tasks 5, 6)
4. **A CMS edit while the site is running:** an editor changes the tagline or unpublishes a service and the public page reflects it on the next load, with no deploy. (Task 2)
5. **The static preview on a sub-path:** every link, image, font and script works under `/cfc-website/`, and the preview tells search engines not to index it. (Task 8)

## File Structure

```
DESIGN.md                                   tokens, type scale, spacing, component rules, do/don't
src/app/(frontend)/styles.css               Tailwind theme tokens
src/app/(frontend)/layout.tsx               fonts, Header, Footer, StickyMobileCTA, skip link
src/app/(frontend)/page.tsx                 Home
src/app/(frontend)/services/page.tsx        Services overview
src/app/(frontend)/services/[slug]/page.tsx Service page
src/app/(frontend)/get-a-quote/page.tsx     Contact block only (form arrives in Phase 5)
src/app/(frontend)/styleguide/page.tsx      every component in every state (noindex)
src/lib/cms.ts                              data getters
src/lib/media-url.ts                        mediaUrl()
src/lib/nav.ts                              navigation config
src/lib/format.ts                           number formatting
src/components/ui/{Button,Card,Container,Section,Accordion}.tsx
src/components/layout/{Header,ServicesMenu,MobileNav,Footer,StickyMobileCTA}.tsx
src/components/home/{Hero,WhyCfc,ServiceFinder,ProblemCard,ServiceCards,ServiceCard,StatBand,FeaturedCaseStudies,CaseStudyCard,Testimonial,LiteYouTube,CrewCallout,ValuesGrid,CtaBand}.tsx
src/components/service/{ServiceHero,SubServiceGrid,ProcessSteps,Proof,BeforeAfterSlider,OtherServices,Faq}.tsx
src/components/icons/service-icons.tsx      anchor → icon map
scripts/build-preview.ts                    static build for GitHub Pages
scripts/publish-preview.ts                  pushes the static build to the gh-pages branch
tests/unit/components/**                    Vitest + RTL
tests/e2e/**                                Playwright
docs/design-review/                         screenshots for sign-off
```

---

### Task 1: Design foundation

**Files:**
- Create: `DESIGN.md`, `src/components/ui/{Button,Card,Container,Section}.tsx`, `src/app/(frontend)/styleguide/page.tsx`
- Modify: `src/app/(frontend)/styles.css`, `src/app/(frontend)/layout.tsx`, `vitest.config.ts` (jsdom project for `tests/unit/components`), `package.json`
- Test: `tests/unit/components/button.test.tsx`, `tests/e2e/styleguide.spec.ts`

**Interfaces:**
- Produces:
  - Tailwind theme tokens: colours `brand` (`#f6912b`), `brand-ink` (an orange dark enough for 4.5:1 text on white), `ink` (`#221f1f`), `surface`, `surface-alt` (light grey), `line`; the 6-step type scale; the 8px spacing scale; radius, shadow and motion duration/easing tokens.
  - `Button` props: `{ href?: string; variant: 'primary' | 'secondary' | 'ghost' | 'on-dark'; size?: 'md' | 'lg'; disabled?: boolean; children }`. Renders `next/link` when `href` is internal, `<a>` for `tel:`, `mailto:` and external URLs, `<button>` otherwise.
  - `Container`, `Section` props: `Section` takes `{ tone: 'white' | 'grey' | 'dark'; id?: string; children }`.
  - `Card` props: `{ href?: string; children }`; when `href` is set the whole card is one link.
  - Dev dependencies added: `@testing-library/react`, `@testing-library/user-event`, `jsdom`, `@axe-core/playwright`. Runtime dependency allowed: `lucide-react` (icons only).

- [ ] **Step 1: Load the five UI skills** named in Global Constraints. Use them to choose the heading and body fonts, the type scale and the token values, working from the brand colours above and the brief's "practical, confident, trades-professional" direction. Look at 6–8 of the real photos in `data/live-assets/files/` so the palette and type suit them.
- [ ] **Step 2: Write `DESIGN.md`:** the tokens with their values, the type scale with sizes and line heights at mobile and desktop, spacing rules, the photo aspect ratio for each component (hero, service card, case-study card, sub-service card, before/after), button and card rules, motion rules, and a short do/don't list taken from section 9 of the brief. Later tasks treat this file as binding.
- [ ] **Step 3: Write the failing tests.** Unit: `Button` with an internal `href` renders a link; with `tel:+18652108012` renders `<a href="tel:+18652108012">`; with `disabled` and no `href` renders a disabled `<button>`. E2E: `/styleguide` loads; has `<meta name="robots" content="noindex">`; axe reports no serious or critical violations; at 375px `document.documentElement.scrollWidth <= 375`; the computed body font size is at least 17px.
- [ ] **Step 4:** Run `pnpm test button` and `pnpm test:e2e styleguide`. Expected: FAIL.
- [ ] **Step 5: Implement** the theme, fonts, the four primitives and the `/styleguide` page showing each primitive in every variant and state on white, grey and dark sections.
- [ ] **Step 6:** Run both again. Expected: PASS.
- [ ] **Step 7: Review against `audit-suite:web-design-guidelines`** and fix what it finds. Save screenshots of `/styleguide` at 375 and 1440px to `docs/design-review/01-styleguide-{375,1440}.png`.
- [ ] **Step 8: Commit.** `"Add design tokens, primitives and styleguide"`

**Gate:** the controller shows Piyush the two styleguide screenshots and `DESIGN.md` before Task 3 starts. Task 2 does not depend on the answer and can proceed.

---

### Task 2: Content plumbing

Not UI work; the UI skills are not needed.

**Files:**
- Create: `src/lib/cms.ts`, `src/lib/media-url.ts`, `src/lib/nav.ts`, `src/lib/format.ts`, `src/hooks/revalidate.ts`
- Modify: `src/globals/SiteSettings.ts`, `src/collections/Services.ts`, the other collections' hooks, `src/seed/content.ts`, `src/seed/index.ts`
- Test: `tests/unit/media-url.test.ts`, `tests/unit/format.test.ts`, `tests/unit/nav.test.ts`, `tests/int/cms.test.ts`, `tests/unit/seed-content.test.ts` (extend)

**Interfaces:**
- Produces:

```ts
// src/lib/cms.ts — all read published content only, depth 1
export async function getSiteSettings(): Promise<SiteSetting>
export async function getServices(): Promise<Service[]>            // order: renovation, home-inventory, infrastructure
export async function getService(slug: string): Promise<Service | null>
export async function getFeaturedCaseStudies(): Promise<CaseStudy[]>  // featured, max 3
export async function getFeaturedTestimonial(): Promise<Testimonial | null>

// src/lib/media-url.ts
export function mediaUrl(media: Media | number | null | undefined): string | null
// normal mode → media.url; when NEXT_PUBLIC_STATIC_PREVIEW === '1' → `${NEXT_PUBLIC_BASE_PATH}/media/${media.filename}`

// src/lib/format.ts
export function formatNumber(n: number): string   // 1234 → "1,234"

// src/lib/nav.ts
export type NavItem = { label: string; href: string; enabled: boolean }
export const NAV: NavItem[]   // Services, Projects, About, Reviews, Careers; only Services enabled in this phase
export function enabledNav(): NavItem[]
```

- New fields, seeded word for word from the brief:
  - `site-settings`: `heroSubline` (14.1 hero subline), `whyCfcIntro` (14.1), `finalCta` (14.1 "Do you have vacant inventory you need renovated? Contact us!"), `servicesOverviewTitle` ("Our Services – Your Success"), `servicesOverviewIntro` (14.2 overview).
  - `services`: `proofStat` group `{ value: number, label: text }`; `proofBeforeAfter` group `{ before, after: upload → media, caption }`; `referenceLinks` array `{ label, url }`.
  - Seed values: Renovation `proofStat` 102 / "Home renovations, 2024"; Home Inventory 119 / "Home sets, 2024"; Infrastructure 221 / "Completed projects, 2024". `proofBeforeAfter`: one pair from `project-408` for Renovation and one from `project-377` for Home Inventory (it includes renovation of existing inventory); none for Infrastructure. Infrastructure `referenceLinks`: the usa.gov Office of Manufactured Housing Programs URL from 14.2, label "Office of Manufactured Housing Programs". `heroImage` for each service chosen from the non-held manifest photos; if no photo honestly fits Infrastructure, leave it empty and record that in `docs/CFC_INPUTS.md`.
  - Because the seed's default mode never edits existing documents, add a one-off, idempotent `backfill` step in `seed()` that sets a new field only where it is currently empty.
- Revalidation: an `afterChange`/`afterDelete` hook on every content collection and the global makes public pages show the change on the next request, using Next 16's documented cache-invalidation API. It must be a no-op when called outside a Next request (seed script, tests).

- [ ] **Step 1: Write the failing tests.** `mediaUrl`: null in → null; normal mode returns `media.url`; with `NEXT_PUBLIC_STATIC_PREVIEW=1` and `NEXT_PUBLIC_BASE_PATH=/cfc-website` returns `/cfc-website/media/<filename>`. `formatNumber(1234) === '1,234'`, `formatNumber(99) === '99'`. `enabledNav()` returns only `Services`. Seed content: the five new settings strings are non-empty and contain no `TODO`; the three `proofStat` values are 102, 119, 221. Integration (`tests/int/cms.test.ts`, after `seed()`): `getServices()` returns the three slugs in order; a service set to draft disappears from `getServices()` and `getService()` returns null; `getFeaturedCaseStudies()` returns 3; a default-mode re-seed backfills `heroSubline` on a settings global that lacks it without changing an edited `tagline`.
- [ ] **Step 2:** Run `pnpm test` and `pnpm test:int cms`. Expected: FAIL.
- [ ] **Step 3: Implement** fields, seed content, backfill, getters, helpers and hooks. Run `pnpm generate:types`.
- [ ] **Step 4:** Run `pnpm test`, `pnpm test:int`, `pnpm exec tsc --noEmit`. Expected: PASS. Run `pnpm seed` on the dev database and confirm the new fields are filled.
- [ ] **Step 5: Commit.** `"Add content getters, new CMS fields and cache revalidation"`

---

### Task 3: Header, footer and mobile call bar

**Files:**
- Create: `src/components/layout/{Header,ServicesMenu,MobileNav,Footer,StickyMobileCTA}.tsx`, `src/components/ui/Accordion.tsx`, `src/app/(frontend)/get-a-quote/page.tsx`
- Modify: `src/app/(frontend)/layout.tsx`, `src/app/(frontend)/styleguide/page.tsx`
- Test: `tests/unit/components/services-menu.test.tsx`, `tests/e2e/chrome.spec.ts`

**Interfaces:**
- Consumes: `getSiteSettings()`, `getServices()`, `enabledNav()`, `Button`, `Container`, tokens from `DESIGN.md`.
- Produces: `Header` (server component; logo, nav, phone link, "Get a Quote" button, "Client Login" link only when `buildertrendPortalUrl` is set). `ServicesMenu` props `{ services: Pick<Service, 'title' | 'slug' | 'tagline' | 'items'>[] }`: a disclosure panel listing the 3 services, each with its sub-services linking to `/services/<slug>#<anchor>`. `MobileNav`: the same content as an expandable list. `Footer`: services with sub-links, enabled company links, contact, LinkedIn, Client Login (when set), copyright; 4 columns on desktop, accordions on mobile. `StickyMobileCTA`: fixed bottom bar under 768px with "Call" (`phoneHref`) and "Get a Quote". `Accordion` props `{ items: { id: string; title: string; content: ReactNode }[] }`. `/get-a-quote`: heading plus phone, email and address from settings as tap-to-call, tap-to-email and a directions link; no form.

- [ ] **Step 1: Load the five UI skills.** Follow `DESIGN.md`.
- [ ] **Step 2: Write the failing tests.** Unit (`ServicesMenu`): closed by default with `aria-expanded="false"`; Enter on the button opens it and shows all 16 sub-service links for the seeded data shape; Escape closes it and returns focus to the button; a service with no items shows its title link only. E2E: the header phone link's `href` is `tel:+18652108012`; at 1440px the Services panel opens on click and a sub-service link navigates to `/services/home-inventory#…`; at 375px the sticky bar is visible with both actions, each at least 44px tall, and the page's last content is not hidden behind it; no "Client Login" link is present (URL unset); no link in the header or footer points at a disabled nav route; a skip link is the first focusable element; axe finds no serious or critical violations at both widths; no horizontal scroll at 375px.
- [ ] **Step 3:** Run the tests. Expected: FAIL.
- [ ] **Step 4: Implement** the components, wire them into the layout, add them to `/styleguide`.
- [ ] **Step 5:** Run the tests. Expected: PASS.
- [ ] **Step 6: Review against `audit-suite:web-design-guidelines`**; fix findings. Screenshots of the header (open menu), footer and mobile bar to `docs/design-review/02-chrome-{375,1440}.png`.
- [ ] **Step 7: Commit.** `"Add header with services menu, footer and mobile call bar"`

---

### Task 4: Home, top half

**Files:**
- Create: `src/components/home/{Hero,WhyCfc,ServiceFinder,ProblemCard,ServiceCards,ServiceCard}.tsx`, `src/components/icons/service-icons.tsx`
- Modify: `src/app/(frontend)/page.tsx`, `src/app/(frontend)/styleguide/page.tsx`
- Test: `tests/unit/components/home-top.test.tsx`, `tests/e2e/home.spec.ts`

**Interfaces:**
- Consumes: `getSiteSettings()`, `getServices()`, `mediaUrl()`, primitives.
- Produces:
  - `Hero` props `{ headline: string; subline?: string | null; image?: Media | null; primary: { label: string; href: string }; secondary?: { label: string; href: string } }`. Text left and photo right on desktop, stacked on mobile; text is never laid over the photo. Home uses headline `tagline` ("We Renovate Homes"), `heroSubline`, buttons "Get a Quote" → `/get-a-quote` and "See Our Projects" (rendered only when the Projects nav item is enabled).
  - `WhyCfc` props `{ intro?: string | null; items: { heading: string; body: string }[] }`; 3 columns.
  - `ServiceFinder` props `{ problems: { sentence: string; serviceSlug: string; anchor?: string | null }[] }`; each `ProblemCard` is one link to `/services/<slug>` or `/services/<slug>#<anchor>`; 5 across desktop, 2 tablet, 1 mobile.
  - `ServiceCards` props `{ services: Service[] }`; equal-height cards with photo, tagline, bulleted sub-services and a link.
  - `serviceIcon(anchor: string): LucideIcon`, with a neutral default.

- [ ] **Step 1: Load the five UI skills.** Follow `DESIGN.md`.
- [ ] **Step 2: Write the failing tests.** Unit: each component returns nothing for empty data (`WhyCfc` with `items: []`, `ServiceFinder` with `problems: []`, `ServiceCards` with `services: []`); `Hero` without `image` renders no `<img>` and no empty box; `ProblemCard` with an anchor links to `/services/infrastructure#<anchor>`; a `ServiceCard` whose service has no `heroImage` still renders title and list. E2E on `/`: exactly one `<h1>` with text "We Renovate Homes"; each of the five problem sentences from section 7 of the brief is a link, and following each lands on the expected service URL in one click (assert the five pathname + hash targets from the seed); three service cards, together listing 16 sub-services; long-text check: with a 90-character service title injected through the Local API the cards stay equal height and nothing overflows at 375px (restore afterwards); axe clean; no horizontal scroll at 375px.
- [ ] **Step 3:** Run the tests. Expected: FAIL.
- [ ] **Step 4: Implement** and assemble the top of the Home page; add each component to `/styleguide`, including its empty-photo and long-text cases.
- [ ] **Step 5:** Run the tests. Expected: PASS.
- [ ] **Step 6: Review against `audit-suite:web-design-guidelines`**; fix findings.
- [ ] **Step 7: Commit.** `"Add Home hero, Why CFC, service finder and service cards"`

---

### Task 5: Home, bottom half

**Files:**
- Create: `src/components/home/{StatBand,FeaturedCaseStudies,CaseStudyCard,Testimonial,LiteYouTube,CrewCallout,ValuesGrid,CtaBand}.tsx`
- Modify: `src/app/(frontend)/page.tsx`, `src/app/(frontend)/styleguide/page.tsx`
- Test: `tests/unit/components/home-bottom.test.tsx`, `tests/e2e/home.spec.ts` (extend)

**Interfaces:**
- Consumes: `getSiteSettings()`, `getFeaturedCaseStudies()`, `getFeaturedTestimonial()`, `formatNumber()`, `mediaUrl()`.
- Produces:
  - `StatBand` props `{ stats: { label: string; y2024?: number | null; y2025?: number | null; y2025IsYearToDate?: boolean | null }[] }`. Dark band. Each metric shows 2024 as the large number with the label "<label>, 2024", and 2025 beneath as "<n> in 2025, year to date" when flagged. Numbers count up once when scrolled into view; with reduced motion or no JavaScript the final number is in the HTML from the start.
  - `CaseStudyCard` props `{ study: CaseStudy; href?: string }`: photo if any, title, and a row of up to 3 facts built only from fields that exist (homes, timeline, city + state). `href` is not passed in this phase (case-study pages arrive in Phase 3).
  - `Testimonial` props `{ testimonial: Testimonial }`: `shortQuote` if set, else the full quote; attribution; a video button only when `youtubeId` is set.
  - `LiteYouTube` props `{ id: string; title: string }`: a thumbnail button that swaps in the `youtube-nocookie.com` iframe on click; nothing from YouTube loads before the click except the thumbnail image.
  - `CrewCallout` props `{ text?: string | null }`; `ValuesGrid` props `{ values: { name: string; line: string }[] }` (3×2 desktop, 1 column mobile); `CtaBand` props `{ text?: string | null; phone: string; phoneHref: string }` with "Get a Quote" and the phone number.
- Home order: Hero, Why CFC, service finder, service cards, stats band, featured case studies, testimonial, crew callout, values, CTA band. (The job map joins between stats and case studies in Phase 4.)

- [ ] **Step 1: Load the five UI skills.** Follow `DESIGN.md`.
- [ ] **Step 2: Write the failing tests.** Unit: `StatBand` server-rendered HTML contains `102`, `119`, `221` and "year to date"; a stat with no `y2025` shows no 2025 line; `StatBand` with `stats: []`, `ValuesGrid` with `[]`, `CrewCallout` and `CtaBand` with empty text return nothing; `CaseStudyCard` with only `homes: '40+'` shows one fact and no separators or "N/A"; `Testimonial` without `youtubeId` has no video button and with an empty quote and no `shortQuote` returns nothing; `LiteYouTube` renders no `<iframe>` until clicked, then one whose `src` starts with `https://www.youtube-nocookie.com/embed/qsTQRAIQbuU`. E2E: with `reducedMotion: 'reduce'` the stat numbers show final values immediately; with JavaScript disabled the page still shows the stats, values and all links; six values visible; three featured case-study cards; the CTA band's phone link is `tel:+18652108012`; no request to any `youtube.com` or `googlevideo.com` host other than the thumbnail before the play click; axe clean; no horizontal scroll at 375px.
- [ ] **Step 3:** Run the tests. Expected: FAIL.
- [ ] **Step 4: Implement** and finish the Home page; add components to `/styleguide`.
- [ ] **Step 5:** Run the tests. Expected: PASS.
- [ ] **Step 6: Review against `audit-suite:web-design-guidelines`**; fix findings. Full-page Home screenshots at 375, 768 and 1440px to `docs/design-review/03-home-{375,768,1440}.png`.
- [ ] **Step 7: Commit.** `"Complete the Home page"`

---

### Task 6: Service page

**Files:**
- Create: `src/components/service/{ServiceHero,SubServiceGrid,ProcessSteps,Proof,BeforeAfterSlider,OtherServices,Faq}.tsx`, `src/app/(frontend)/services/[slug]/page.tsx`
- Modify: `src/app/(frontend)/styleguide/page.tsx`
- Test: `tests/unit/components/service.test.tsx`, `tests/e2e/service.spec.ts`

**Interfaces:**
- Consumes: `getService()`, `getServices()`, `getSiteSettings()`, `Hero`, `WhyCfc`, `CaseStudyCard`, `CtaBand`, `Accordion`, `serviceIcon()`, `mediaUrl()`.
- Produces: `/services/[slug]` with `generateStaticParams` from `getServices()` and a 404 for unknown or unpublished slugs. Section order (section 7 of the brief): 1 hero (`outcomeHeadline` or, if empty, `title`; `summary`; photo; "Get a Quote" and "Call"); 2 "What's included" `SubServiceGrid` (one card per item: icon, heading, description if any; `id` = item `anchor`); 3 `ProcessSteps`, only when `stepsConfirmed` is true and steps exist; 4 `Proof` (headline number from `proofStat`, `BeforeAfterSlider` from `proofBeforeAfter`, the first related case study as a card; each part independent, whole section hidden if all three are empty); 5 the job map (Phase 4; nothing rendered now); 6 `WhyCfc` strip; 7 `Faq`, hidden when empty; 8 `CtaBand`; then `OtherServices` (cards for the other two) and any `referenceLinks`.
  - `BeforeAfterSlider` props `{ before: Media; after: Media; caption?: string | null }`: a draggable handle that works by mouse, touch and keyboard (a native range input or `role="slider"` with arrow keys, Home and End), visible "Before" and "After" labels, both images with their CMS alt text. Without JavaScript both images show side by side (stacked on mobile) with their labels.
  - Scroll-margin on anchored cards so a `#anchor` link is not hidden under the sticky header.

- [ ] **Step 1: Load the five UI skills.** Follow `DESIGN.md`.
- [ ] **Step 2: Write the failing tests.** Unit: `SubServiceGrid` gives each card the item's `anchor` as `id` and renders heading-only items without an empty paragraph; `ProcessSteps` returns nothing when `confirmed` is false even with steps; `Proof` with only a stat renders the stat alone, and with nothing returns nothing; `Faq` with `[]` returns nothing; `BeforeAfterSlider` exposes a slider with `aria-valuenow` 50 that moves to 60 on ArrowRight ×(step count) and to 0 on Home. E2E for `/services/home-inventory`: h1 is "Fill your vacant lots with move-in-ready homes"; 5 sub-service cards; visiting `/services/home-inventory#<skirting anchor>` scrolls that card fully into view below the header; no "How it works" section (steps unconfirmed) and no FAQ section; the proof number "119" with its label; the slider handle can be dragged by touch at 375px; cards for the other two services link correctly; "Call" is `tel:+18652108012`. For `/services/renovation` and `/services/infrastructure`: status 200, exactly one h1, 6 and 5 sub-service cards, the usa.gov link present on Infrastructure only, and a section whose data is empty is absent from the DOM. `/services/nope` is 404. axe clean on all three; no horizontal scroll at 375px.
- [ ] **Step 3:** Run the tests. Expected: FAIL.
- [ ] **Step 4: Implement** the components and the route; add components to `/styleguide`, including the slider.
- [ ] **Step 5:** Run the tests. Expected: PASS.
- [ ] **Step 6: Review against `audit-suite:web-design-guidelines`**; fix findings. Full-page screenshots of `/services/home-inventory` at 375, 768 and 1440px to `docs/design-review/04-service-{375,768,1440}.png`.
- [ ] **Step 7: Commit.** `"Add the service page template"`

---

### Task 7: Services overview

**Files:**
- Create: `src/app/(frontend)/services/page.tsx`, `src/components/service/ServiceOverviewCard.tsx`
- Test: `tests/e2e/services-overview.spec.ts`, `tests/unit/components/service-overview.test.tsx`

**Interfaces:**
- Consumes: `getServices()`, `getSiteSettings()`, `ServiceFinder`, `CtaBand`, `mediaUrl()`.
- Produces: `/services`: heading from `servicesOverviewTitle`, intro from `servicesOverviewIntro`, the `ServiceFinder`, then one large `ServiceOverviewCard` per service (props `{ service: Service }`): real photo, tagline, `outcomeHeadline` as the one-line outcome when set, the full list of sub-services each linking to its anchor, and a link to the service page. Then `CtaBand`.

- [ ] **Step 1: Load the five UI skills.** Follow `DESIGN.md`.
- [ ] **Step 2: Write the failing tests.** Unit: a card for a service with no `outcomeHeadline` and no photo renders title, tagline and list only. E2E: `/services` shows all 16 sub-service names without any click; each sub-service link goes to the right `/services/<slug>#<anchor>`; the five problem cards are present; one h1; axe clean; no horizontal scroll at 375px.
- [ ] **Step 3:** Run the tests. Expected: FAIL.
- [ ] **Step 4: Implement.**
- [ ] **Step 5:** Run the tests. Expected: PASS.
- [ ] **Step 6: Review against `audit-suite:web-design-guidelines`**; fix findings. Screenshots to `docs/design-review/05-services-{375,1440}.png`.
- [ ] **Step 7: Commit.** `"Add the services overview page"`

---

### Task 8: Static preview for GitHub Pages

**Files:**
- Create: `scripts/build-preview.ts`, `scripts/publish-preview.ts`
- Modify: `next.config.ts`, `package.json`, `README.md`, `.gitignore`
- Test: `tests/unit/preview-config.test.ts`, `tests/e2e/preview.spec.ts`

**Interfaces:**
- Produces:
  - `pnpm preview:build`: produces `preview-out/` (git-ignored), a fully static copy of the public pages for the sub-path `/cfc-website`. Approach: copy the project to a temp folder without `src/app/(payload)`, build there with `NEXT_PUBLIC_STATIC_PREVIEW=1`, `NEXT_PUBLIC_BASE_PATH=/cfc-website`, Next's `output: 'export'`, `basePath`, unoptimised images and a separate dist dir, reading content from the local database at build time; then copy only the media files that the exported HTML references into `preview-out/media/`, add `.nojekyll`, and a `robots.txt` that disallows everything. If static export proves unworkable with this Payload version, fall back to crawling a local production server and saving each route; record which approach was used in the README.
  - Every exported page carries `<meta name="robots" content="noindex, nofollow">` in preview mode, and `/styleguide` is included.
  - `pnpm preview:publish`: force-pushes `preview-out/` as the only content of the `gh-pages` branch of `origin`. It refuses to run if `preview-out/` is missing or older than the last commit, prints the URL it will publish to, and is run only when Piyush asks for a preview to be published.
  - In normal mode none of this changes behaviour: no `basePath`, no `output`, images optimised.

- [ ] **Step 1: Write the failing tests.** Unit: the function that builds the Next config returns no `output` and no `basePath` by default, and `output: 'export'`, `basePath: '/cfc-website'`, `images.unoptimized: true` when `NEXT_PUBLIC_STATIC_PREVIEW=1`. E2E (`preview.spec.ts`, serves `preview-out/` under `/cfc-website/` with a small static server on a free port): `/cfc-website/` and `/cfc-website/services/home-inventory/` return 200; every `<a>`, `<img>`, `<link>` and `<script>` URL on those two pages that starts with `/` starts with `/cfc-website/` and returns 200; the robots meta is present; `/cfc-website/admin` is 404; no file under `preview-out/` matches a held photo's file name; no request leaves for `localhost:3210` or any `/api/` path.
- [ ] **Step 2:** Run the tests. Expected: FAIL.
- [ ] **Step 3: Implement** the config switch and both scripts.
- [ ] **Step 4:** Run `pnpm preview:build`, then the tests. Expected: PASS. Run `pnpm build` (normal mode). Expected: exit 0.
- [ ] **Step 5: Document** both commands in the README, including that the preview has no admin, no working form and no redirects.
- [ ] **Step 6: Commit.** `"Add static preview build for GitHub Pages"`

**Gate:** publishing is an outside action. The controller asks Piyush before the first `pnpm preview:publish` and before enabling GitHub Pages on the `gh-pages` branch.

---

### Task 9: Design QA and sign-off package

**Files:**
- Create: `tests/e2e/design-qa.spec.ts`, `docs/design-review/README.md`
- Modify: whatever the QA finds

- [ ] **Step 1: Load the five UI skills.**
- [ ] **Step 2: Write `design-qa.spec.ts`:** for `/`, `/services`, the three service pages and `/get-a-quote`, at 375, 768 and 1440px: take a full-page screenshot into `docs/design-review/final/`; assert no horizontal scroll; assert no text node contains `TODO`, `Lorem`, `N/A` or `undefined`; assert every `<img>` has non-empty alt and a natural width above 0; assert every interactive element is at least 44px in its smaller dimension at 375px; run axe.
- [ ] **Step 3:** Run it. Fix every failure in the component that owns it.
- [ ] **Step 4: Look at every screenshot** and review each for alignment, spacing consistency, text wrapping, image cropping, contrast and broken states, against `DESIGN.md` and `audit-suite:web-design-guidelines`. Fix what you find; re-run.
- [ ] **Step 5: Lighthouse (mobile)** on `/` and `/services/home-inventory` against a production build. Targets: Performance ≥ 90, Accessibility ≥ 95, SEO ≥ 95 (SEO may fall short until Phase 5 adds metadata; record the scores either way).
- [ ] **Step 6: Write `docs/design-review/README.md`:** what CFC is being asked to approve, the screenshots in order, known stand-ins (photos, logo, colours), what is deliberately absent (job map, case-study pages, quote form), and the open questions for CFC from `docs/CFC_INPUTS.md`.
- [ ] **Step 7: Commit.** `"Design QA pass and sign-off package"`

---

## Done when

- `pnpm test`, `pnpm test:int`, `pnpm test:e2e` and `pnpm build` pass.
- From Home, each of the five service-finder problems reaches its service in one click, and `/services` shows all 16 sub-services without a click.
- Every section hides itself when its data is missing, proven by a test per component.
- `pnpm preview:build` produces a working static copy under `/cfc-website/`.
- `docs/design-review/` holds the sign-off package, and Piyush has been asked whether to publish the preview.
