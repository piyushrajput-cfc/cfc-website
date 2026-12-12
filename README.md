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
| `pnpm seed` | Load the brief's section 14 content (`scripts/seed.ts`). Default mode creates documents that are missing and leaves existing ones, and a seeded site-settings global, untouched, so CMS edits survive. `pnpm seed -- --overwrite` (or `SEED_OVERWRITE=1 pnpm seed`) rewrites every seeded document and the global back to the brief. Logs the mode and created / skipped / overwritten counts per collection. Optional `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` create a first admin only when no user exists. |
