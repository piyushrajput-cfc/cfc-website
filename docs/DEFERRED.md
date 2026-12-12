# Deferred work

Things found in review that are not fixed yet, grouped by when they need to be done.

## Before first deploy to a real host

- Create and commit an initial Payload migration, and run `payload migrate` in the deploy build. The Postgres adapter only pushes the schema outside production. Never run the seed from a shell against a hosted database before migrations exist.
- Seed the admin before the URL is shared.
- Remove the GraphQL routes and set `graphQL: { disable: true }`.
- Fail at boot in production when there is no Blob token, and consider client uploads for the 4.5 MB request limit.
- Set `serverURL` and `csrf`.
- Require a second explicit confirmation for seed overwrite when `NODE_ENV=production` or the database is not local.
- Verify the trailing-slash redirects (`/portfolio/`, `/portfolio/?utm_source=x`) on the deployed build, not only in `next dev`.
- Check the asset fetch report is complete before a hosted seed.
- Add a Payload email adapter so password reset works.

## Phase 2

- Constrain `services.slug` to `SERVICE_SLUGS`.
- In `tests/int/content-access.test.ts`, assert Forbidden instead of a bare `.rejects.toThrow()`.
- Decide one source of truth for the Paycom and Buildertrend portal URLs (an env var or a site-settings field).
- Brief copy that needs fields: hero subline, Why CFC intro, final call to action, services overview title and intro, usa.gov link.

## Phase 3

- The front end must filter on `roles.active` and `featured`; both are publicly readable.
- Soften inferential alt words and shorten alt text over 125 characters.
- Careers intro and offer copy need fields, and so do Oak Grove's partner, "18 months" and "longest-running" facts.

## Phase 4

- Public job data leaves only through the allow-listed GeoJSON route; jobs are not publicly readable.
- Test the GeoJSON output for address-like fields (the schema test checks field names only).
- Validate `lat`, `lng` and `completionMonth`.
- Remove the `sample-*` jobs from the seed once real jobs exist.

## Phase 5

- Put a canonical URL on every page. `skipTrailingSlashRedirect` is global, so `/x` and `/x/` both answer 200.
- Restrict `buildertrendLeadFormEmbed` (raw HTML) to admins before rendering it.
- The e2e suite needs its own database and `reuseExistingServer: false` once tests write data.
- Add one REST-level check that an editor cannot read quote requests.
- Name the quote form's `services` options as a constant.
- Add a length limit on quote `state`.
- Bring in the existing SEO descriptions from section 14.7 of the brief.

## Phase 6

- Add a last-admin guard so the final admin cannot be deleted or demoted.
- Add a lint script.
- `test:int` hard-codes the database URL, and the `seed-media` tests skip when the photos are absent. Decide both before CI exists.

## For Piyush / CFC to decide

- Any logged-in account (admin or editor) can edit site settings and jobs.
- The two held Reno-ABR-14 photos (`IMG_2431`, `IMG_2432`).
- How long quote requests are kept (retention period).
