# Community First Construction website

Marketing site for Community First Construction (CFC), replacing communityfirstconstruction.com. One Next.js (App Router) app with Payload CMS 3 mounted inside it (admin at `/admin`), Postgres for data, Tailwind CSS for the public pages.

The decisions are in `docs/superpowers/specs/2026-12-12-cfc-website-design.md`. The content and page specs are in `docs/BRIEF.md`.

## Prerequisites

- Node 22.23.5+, 24.22.3+ or 26.13.1+
- pnpm
- Postgres running locally

## Setup

Create the two databases (development and integration tests):

```sh
createdb cfc_website
createdb cfc_website_test
```

Copy `.env.example` to `.env` and set `DATABASE_URL` (for example `postgres://localhost:5432/cfc_website`) and `PAYLOAD_SECRET` (any long random string). Those two are the only required variables; the rest are optional in development.

```sh
pnpm install
pnpm exec playwright install chromium
pnpm dev
```

## Scripts

| Script | What it does |
|---|---|
| `pnpm dev` | Start the dev server on port 3000 |
| `pnpm build` | Production build |
| `pnpm test` | Vitest unit tests (`tests/unit`, no database) |
| `pnpm test:int` | Vitest integration tests (`tests/int`) against the `cfc_website_test` database |
| `pnpm test:e2e` | Playwright tests (`tests/e2e`); starts its own dev server on port 3417 |
| `pnpm fetch-assets` | Download the live site's photos into `data/live-assets/files/` (git-ignored) and write a fetch report. Run it before `pnpm seed`, or the seed creates no photos. |
| `pnpm seed` | Load the brief's section 14 content (`scripts/seed.ts`). Default mode creates documents that are missing and leaves existing ones, and a seeded site-settings global, untouched, so CMS edits survive. Logs the mode and created / skipped / overwritten counts per collection. Optional `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` create a first admin, before anything else, only when no user exists. See "Seeding" below. |

## Seeding

- **Overwrite mode** rewrites every seeded document and the global back to the brief. Turn it on with `pnpm seed -- --overwrite` or `SEED_OVERWRITE=1 pnpm seed`. A bare `pnpm seed --overwrite` is silently ignored (pnpm does not pass the flag to the script), so the seed runs in default mode.
- **The seed is a bootstrap tool, not a sync.** Default mode re-creates any seeded document an editor has deleted. Never wire it into the build or the deploy.

## Environment switches for tests

These exist only for the test suites. Never set them on a host.

- `NEXT_DIST_DIR`: build output folder for Next.js (default `.next`). Playwright sets it to `.next-e2e` so the e2e dev server does not clash with `pnpm dev`.
- `MEDIA_STATIC_DIR`: folder for uploaded media (default `media`). `vitest.setup.ts` points it at a throwaway temp folder so integration tests never share files with the dev `media/` folder.
