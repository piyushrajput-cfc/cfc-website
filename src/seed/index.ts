import type { CollectionSlug, Payload } from 'payload'

import { content } from './content'

export type SeedOptions = {
  /** false (default): create missing documents, leave existing ones untouched. true: rewrite seeded documents and the global in full. */
  overwrite?: boolean
}
export type SeedSummary = Record<string, { created: number; skipped: number; overwritten: number }>

/**
 * Create a document by a unique key, or (overwrite mode only) rewrite it. Only documents
 * matching the key are touched, so nothing the seed does not own is ever deleted.
 */
const upsert = async (
  payload: Payload,
  overwrite: boolean,
  report: SeedSummary,
  collection: CollectionSlug,
  key: string,
  data: Record<string, unknown>,
): Promise<number | string> => {
  const existing = await payload.find({
    collection,
    where: { [key]: { equals: data[key] } },
    limit: 1,
    depth: 0,
    draft: true,
    overrideAccess: true,
  })
  const found = existing.docs[0]
  const tally = (report[collection] ??= { created: 0, skipped: 0, overwritten: 0 })
  if (found && !overwrite) {
    tally.skipped++
    return found.id
  }
  if (found) {
    tally.overwritten++
    const updated = await payload.update({
      collection,
      id: found.id,
      data,
      depth: 0,
      overrideAccess: true,
    } as Parameters<Payload['update']>[0])
    return updated.id
  }
  tally.created++
  const created = await payload.create({
    collection,
    data,
    depth: 0,
    overrideAccess: true,
  } as Parameters<Payload['create']>[0])
  return created.id
}

export async function seed(payload: Payload, options: SeedOptions = {}): Promise<SeedSummary> {
  const overwrite = options.overwrite ?? false
  const report: SeedSummary = {}
  const serviceIds = new Map<string, number | string>()
  for (const { title, slug, tagline, summary, outcomeHeadline, ctaLabel, items, steps, stepsConfirmed, faqs } of content.services) {
    const id = await upsert(payload, overwrite, report, 'services', 'slug', {
      title,
      slug,
      tagline: tagline ?? null,
      summary: summary ?? null,
      outcomeHeadline: outcomeHeadline ?? null,
      ctaLabel: ctaLabel ?? null,
      items: items.map((i) => ({ heading: i.heading, body: i.body ?? null, anchor: i.anchor })),
      steps: steps.map((s) => ({ title: s.title, body: s.body ?? null })),
      stepsConfirmed,
      faqs,
      _status: 'published',
    })
    serviceIds.set(slug, id)
  }

  const caseStudyIds = new Map<string, number | string>()
  for (const { relatedServiceSlugs, ...cs } of content.caseStudies) {
    const id = await upsert(payload, overwrite, report, 'case-studies', 'slug', {
      client: null,
      city: null,
      state: null,
      scope: null,
      homes: null,
      start: null,
      end: null,
      ...cs,
      relatedServices: relatedServiceSlugs.map((s) => serviceIds.get(s)!),
      _status: 'published',
    })
    caseStudyIds.set(cs.slug, id)
  }

  for (const t of content.testimonials) await upsert(payload, overwrite, report, 'testimonials', 'name', t)
  for (const m of content.team) await upsert(payload, overwrite, report, 'team', 'name', m)
  for (const r of content.roles) await upsert(payload, overwrite, report, 'roles', 'title', r)
  for (const a of content.articles) await upsert(payload, overwrite, report, 'articles', 'slug', { ...a, _status: 'draft' })

  for (const { caseStudySlug, communityName, homes, ...job } of content.jobs) {
    await upsert(payload, overwrite, report, 'jobs', 'jobId', {
      ...job,
      communityName: communityName ?? null,
      homes: homes ?? null,
      completionMonth: null,
      published: true,
      caseStudy: caseStudyIds.get(caseStudySlug)!,
    })
  }

  // The global is written when it has never been seeded (no phone) or in overwrite mode.
  // It is overwritten fully: every field is written, unset ones as null.
  const s = content.siteSettings
  const current = await payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true })
  const globalTally = (report['site-settings'] = { created: 0, skipped: 0, overwritten: 0 })
  if (current.phone && !overwrite) {
    globalTally.skipped++
  } else {
    if (current.phone) globalTally.overwritten++
    else globalTally.created++
    await payload.updateGlobal({
      slug: 'site-settings',
      data: {
        ...s,
        problems: s.problems.map((p) => ({ ...p, anchor: p.anchor ?? null })),
        trust: s.trust,
        buildertrendLeadFormEmbed: null,
        buildertrendPortalUrl: null,
        paycomJobsUrl: null,
      },
      overrideAccess: true,
    })
  }

  // First admin, only when no user exists yet. Credentials come from env and are never logged.
  const email = process.env.SEED_ADMIN_EMAIL
  const password = process.env.SEED_ADMIN_PASSWORD
  if (email && password) {
    const { totalDocs } = await payload.count({ collection: 'users', overrideAccess: true })
    if (totalDocs === 0) {
      await payload.create({
        collection: 'users',
        data: { email, password, role: 'admin' },
        overrideAccess: true,
      })
    }
  }
  return report
}
