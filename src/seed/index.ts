import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { CollectionSlug, Payload } from 'payload'

import { isUsableAlt } from '@/lib/asset-checks'

import { content } from './content'

type ManifestEntry = {
  file: string
  kind: 'logo' | 'portfolio' | 'other'
  project?: '377' | '408' | 'abr-14'
  pair?: number
  side?: 'before' | 'after'
  alt: string
  hold?: boolean
}
const ASSETS_DIR = path.resolve(process.cwd(), 'data/live-assets')
const CASE_STUDY_SLUG = { '377': 'project-377', '408': 'project-408', 'abr-14': 'reno-abr-14' } as const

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

/**
 * Upload the manifest's images, keyed on `sourceKey` (the manifest `file` name). Payload can store
 * a file under another name when that name is taken, so `filename` is never relied on.
 * Default mode uploads only what is missing; overwrite mode also resets alt text. Skipped:
 * held entries (not approved by CFC), entries with unusable alt text, and files not on disk
 * (the images are git-ignored; run `pnpm fetch-assets`).
 */
async function seedMedia(
  payload: Payload,
  overwrite: boolean,
  report: SeedSummary,
): Promise<Map<string, number | string>> {
  const ids = new Map<string, number | string>()
  const manifestPath = path.join(ASSETS_DIR, 'manifest.json')
  if (!existsSync(manifestPath)) return ids
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8')) as ManifestEntry[]
  const tally = (report.media = { created: 0, skipped: 0, overwritten: 0 })
  let absent = 0
  for (const entry of manifest) {
    if (entry.hold) continue
    if (!isUsableAlt(entry.alt, entry.file)) {
      payload.logger.warn(`Seed: skipping ${entry.file}: alt text is missing or generic.`)
      tally.skipped++
      continue
    }
    let found = (
      await payload.find({
        collection: 'media',
        where: { sourceKey: { equals: entry.file } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      })
    ).docs[0]
    if (!found) {
      // Uploaded before `sourceKey` existed: adopt it by its file name.
      const legacy = (
        await payload.find({
          collection: 'media',
          where: { and: [{ filename: { equals: entry.file } }, { sourceKey: { exists: false } }] },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        })
      ).docs[0]
      if (legacy) {
        found = await payload.update({
          collection: 'media',
          id: legacy.id,
          data: { sourceKey: entry.file },
          depth: 0,
          overrideAccess: true,
        })
      }
    }
    if (found) {
      ids.set(entry.file, found.id)
      if (overwrite) {
        tally.overwritten++
        await payload.update({ collection: 'media', id: found.id, data: { alt: entry.alt }, depth: 0, overrideAccess: true })
      } else tally.skipped++
      continue
    }
    const filePath = path.join(ASSETS_DIR, 'files', entry.file)
    if (!existsSync(filePath)) {
      absent++
      tally.skipped++
      continue
    }
    const created = await payload.create({
      collection: 'media',
      data: { alt: entry.alt, sourceKey: entry.file },
      filePath,
      depth: 0,
      overrideAccess: true,
    })
    ids.set(entry.file, created.id)
    tally.created++
  }
  if (absent) payload.logger.warn(`Seed: ${absent} manifest image(s) not on disk; run \`pnpm fetch-assets\` first.`)
  return ids
}

/** Attach before/after pairs and gallery to the three portfolio case studies. */
async function attachPortfolio(
  payload: Payload,
  overwrite: boolean,
  mediaIds: Map<string, number | string>,
): Promise<void> {
  const manifestPath = path.join(ASSETS_DIR, 'manifest.json')
  if (!existsSync(manifestPath)) return
  const manifest = (JSON.parse(readFileSync(manifestPath, 'utf8')) as ManifestEntry[]).filter(
    (e) => e.kind === 'portfolio' && e.project,
  )
  for (const [project, slug] of Object.entries(CASE_STUDY_SLUG)) {
    const entries = manifest.filter((e) => e.project === project)
    const pairNumbers = [...new Set(entries.filter((e) => e.pair).map((e) => e.pair!))].sort((a, b) => a - b)
    const pairs = pairNumbers.flatMap((n) => {
      const before = mediaIds.get(entries.find((e) => e.pair === n && e.side === 'before')?.file ?? '')
      const after = mediaIds.get(entries.find((e) => e.pair === n && e.side === 'after')?.file ?? '')
      return before !== undefined && after !== undefined ? [{ before, after, caption: null }] : []
    })
    const gallery = entries
      .filter((e) => !e.pair)
      .flatMap((e) => (mediaIds.has(e.file) ? [mediaIds.get(e.file)!] : []))

    const { docs } = await payload.find({
      collection: 'case-studies',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      draft: true,
      overrideAccess: true,
    })
    const doc = docs[0]
    if (!doc) continue
    const data: Record<string, unknown> = {}
    if (pairs.length && (overwrite || !doc.beforeAfterPairs?.length)) data.beforeAfterPairs = pairs
    if (gallery.length && (overwrite || !doc.gallery?.length)) data.gallery = gallery
    if (Object.keys(data).length) {
      await payload.update({
        collection: 'case-studies',
        id: doc.id,
        data,
        depth: 0,
        overrideAccess: true,
      } as Parameters<Payload['update']>[0])
    }
  }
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

  const mediaIds = await seedMedia(payload, overwrite, report)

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
  await attachPortfolio(payload, overwrite, mediaIds)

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
        paycomJobsUrl: s.paycomJobsUrl,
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
