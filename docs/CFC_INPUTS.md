# CFC inputs tracker

Items still needed from CFC (brief section 14.8). Send this list to CFC. Stand-ins come from section 5.2 of the design spec.

| Item | Needed by | Status | Stand-in | Received |
|---|---|---|---|---|
| Domain, DNS and Google Business Profile access | Day 1 | waiting | Nothing yet; work uses the preview URL | |
| Logo files and brand colours | Day 1 | waiting | Logo file and colour values sampled from the live site | |
| Approver name | Day 1 | waiting | None | |
| Buildertrend Lead Contact Form embed code and client portal URL | Day 3 | waiting | Native quote form; "Client Login" link hidden while the portal URL is empty | |
| Paycom careers URL | Day 3 | waiting | `https://www.paycomonline.net/v4/ats/web.php/jobs?clientkey=BE791D67E4686F3397AFD6EE5C3D5150&fromClientSide=true`, the iframe URL on the current `/career` page; seeded as `paycomJobsUrl` | |
| KML export of "CFC Service Areas" (Google My Maps) | Day 3 | waiting | Skipped; KML import path is built and tested with a fixture | |
| Buildertrend Jobs List export (all completed jobs: name, address, zip, Type, status, dates) + which Types map to which service | Day 3 | waiting | `data/jobs.sample.csv` built from section 14.4; importer tested against a synthetic file shaped like a Buildertrend export | |
| Licenses, insurance and bonding details | Day 3 | waiting | Trust block hidden (fewer than 2 confirmed items) | |
| Locations for #377, #408 and ABR-14; original "before" photos; Oak Grove and Manteno photos | Day 3 | waiting | Gallery-style case studies with no location facts and no map marker; Oak Grove and Manteno publish with facts and story only, photo blocks hidden | |
| Final 2025 stats + 2026 to date | Day 3 | waiting | 2025 labelled "year to date" | |
| Nick Najjar's testimonial quote text (the brief has only his name, company and the YouTube video `qsTQRAIQbuU`) | Day 3 | stand-in in place | Written quote copied word for word from the live `/testimonials` page (three paragraphs, seeded in `src/seed/content.ts`); CFC to confirm they are happy for it to be reused | |
| Confirm `docs/BRIEF.md` against the original | Before copy goes onto designed pages | waiting (Piyush) | `docs/BRIEF.md` was transcribed from the planning conversation, not copied from the original file; Piyush to check it against his original | |
| Preview deployment and real host | Before launch | skipped for now | The preview deployment task was skipped. The code is in a public GitHub repo and a static GitHub Pages preview is planned in Phase 2. A real host is still needed before launch: a Vercel project, hosted Postgres, a Blob store, Resend and Turnstile | |

## Notes from the live-site asset pull (12 Dec 2026)

- **Logo and colours:** `CFC-Logo-Orange.png` and `CFC-Logo-White.png` come from the live site; `data/live-assets/brand.json` holds orange `#f6912b` and charcoal `#221f1f` (theme CSS; the logo artwork itself is `#f48e30`). Still need CFC's own logo files and brand colours.
- **Portfolio counts match the brief:** #377 has 5 before/after pairs, #408 has 5 pairs and 3 extra photos, Reno-ABR-14 has 7 pairs and 9 extra photos. The page holds 46 portfolio images in total (not 97) plus one unattributed banner photo.
- **Reno-ABR-14 "before" images are screenshots** (about 540 px wide, taken from a video). The pairs are kept; ask CFC for the original photos.
- **#408 extra photo `IMG_1169`** is a "before"-state photo placed under "More Pictures" on the live page; it is in the gallery with alt text that says so.
- **Third-party branding (held back):** two Reno-ABR-14 "after" photos (`IMG_2431`, `IMG_2432`) show a trailer with another company's name and phone number, and workers' faces are partly visible. They are marked `hold: true` in `data/live-assets/manifest.json`: the seed does not upload or attach them, so Reno-ABR-14 shows 5 of its 7 pairs until CFC decides whether to keep, crop or replace them. `IMG_2433` (exterior, in the gallery) shows the home from further away; check it too.
- **Stand-in photos:** all photos are the current site's, used with the owner's approval until CFC supplies originals. No locations are given or guessed in alt text.
