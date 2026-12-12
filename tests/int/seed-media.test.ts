import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs'
import path from 'node:path'
import type { Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { seed } from '@/seed'

import { closeTestPayload, getTestPayload, resetCollections } from './helpers'

const assets = path.resolve(__dirname, '../../data/live-assets')
const manifest = JSON.parse(readFileSync(path.join(assets, 'manifest.json'), 'utf8')) as {
  file: string
  kind: string
  project?: string
  side?: string
  hold?: boolean
}[]
const seeded = manifest.filter((m) => !m.hold)
const filesDir = path.join(assets, 'files')
const missing = seeded.filter((m) => !existsSync(path.join(filesDir, m.file)))
const haveFiles = existsSync(filesDir) && readdirSync(filesDir).length > 0 && missing.length === 0

// The live page has 5 / 5 / 7 pairs (as the brief says). Two Reno-ABR-14 "after" photos are held back
// until CFC approves them (they show another company's name and phone number), so 5 pairs are seeded.
const PAIRS = { 'project-377': 5, 'project-408': 5, 'reno-abr-14': 5 } as const

describe.skipIf(!haveFiles)('seed media', () => {
  let payload: Payload
  const count = async (collection: 'media' | 'case-studies') =>
    (await payload.count({ collection, overrideAccess: true })).totalDocs
  const study = async (slug: string) =>
    (
      await payload.find({
        collection: 'case-studies',
        where: { slug: { equals: slug } },
        depth: 0,
        draft: true,
        limit: 1,
        overrideAccess: true,
      })
    ).docs[0]!

  beforeAll(async () => {
    payload = await getTestPayload()
  })
  beforeEach(async () => {
    await resetCollections(payload, ['jobs', 'case-studies', 'media'])
  })
  afterAll(async () => {
    await resetCollections(payload, ['jobs', 'case-studies', 'media'])
    await closeTestPayload()
  })

  it('uploads every manifest entry with alt text and attaches the pairs', async () => {
    const report = await seed(payload)
    expect(await count('media')).toBe(seeded.length)
    expect(report.media?.created).toBe(seeded.length)

    const all = await payload.find({ collection: 'media', limit: 200, depth: 0, overrideAccess: true })
    for (const m of all.docs) expect((m.alt ?? '').trim().length, m.filename ?? '').toBeGreaterThanOrEqual(15)

    for (const [slug, pairs] of Object.entries(PAIRS)) {
      expect((await study(slug)).beforeAfterPairs, slug).toHaveLength(pairs)
    }
    expect((await study('project-408')).gallery).toHaveLength(3)
    expect((await study('reno-abr-14')).gallery).toHaveLength(9)
    expect((await study('project-377')).gallery ?? []).toHaveLength(0)
  })

  it('does not add media or rows on a second run, in either mode', async () => {
    await seed(payload)
    await seed(payload)
    expect(await count('media')).toBe(seeded.length)
    expect((await study('project-377')).beforeAfterPairs).toHaveLength(5)

    await seed(payload, { overwrite: true })
    await seed(payload, { overwrite: true })
    expect(await count('media')).toBe(seeded.length)
    expect((await study('reno-abr-14')).beforeAfterPairs).toHaveLength(5)
    expect((await study('reno-abr-14')).gallery).toHaveLength(9)
  })

  it('never uploads held images', async () => {
    await seed(payload)
    for (const m of manifest.filter((e) => e.hold)) {
      const r = await payload.find({
        collection: 'media',
        where: { sourceKey: { equals: m.file } },
        depth: 0,
        overrideAccess: true,
      })
      expect(r.totalDocs, m.file).toBe(0)
    }
  })

  it('stays idempotent when a file with the same name is already in the media folder', async () => {
    const dir = process.env.MEDIA_STATIC_DIR!
    const first = seeded[0]!.file
    mkdirSync(dir, { recursive: true })
    copyFileSync(path.join(filesDir, first), path.join(dir, first))

    try {
    await seed(payload)
    expect(await count('media')).toBe(seeded.length)
    const renamed = await payload.find({
      collection: 'media',
      where: { sourceKey: { equals: first } },
      depth: 0,
      overrideAccess: true,
    })
    expect(renamed.docs[0]!.filename).not.toBe(first) // the collision really happened

    await seed(payload)
    expect(await count('media')).toBe(seeded.length)
    await seed(payload, { overwrite: true })
    expect(await count('media')).toBe(seeded.length)
    } finally {
      rmSync(path.join(dir, first), { force: true }) // the orphan file is not ours to leave behind
    }
  })

  it('adopts existing media that has no sourceKey yet (seeded before the field existed)', async () => {
    await seed(payload)
    await payload.update({
      collection: 'media',
      where: { id: { exists: true } },
      data: { sourceKey: null },
      overrideAccess: true,
    })
    await seed(payload)
    expect(await count('media')).toBe(seeded.length)
  })

  it('keeps an unpublished case study a draft while filling its photos', async () => {
    await seed(payload)
    const cs = await study('project-408')
    await payload.update({
      collection: 'case-studies',
      id: cs.id,
      data: { _status: 'draft', beforeAfterPairs: [], gallery: [] },
      draft: true,
      overrideAccess: true,
    })
    expect((await study('project-408'))._status).toBe('draft')
    expect((await study('project-408')).beforeAfterPairs ?? []).toHaveLength(0)

    await seed(payload)
    const after = await study('project-408')
    expect(after._status).toBe('draft')
    expect(after.beforeAfterPairs).toHaveLength(5)
  })

  it('default mode leaves photos an editor already attached', async () => {
    await seed(payload)
    const cs = await study('project-377')
    const first = cs.beforeAfterPairs![0]!
    await payload.update({
      collection: 'case-studies',
      id: cs.id,
      data: { beforeAfterPairs: [{ before: first.before, after: first.after, caption: 'Editor edit' }] },
      overrideAccess: true,
    })
    await seed(payload)
    expect((await study('project-377')).beforeAfterPairs).toHaveLength(1)
    await seed(payload, { overwrite: true })
    expect((await study('project-377')).beforeAfterPairs).toHaveLength(5)
  })
})

if (!haveFiles) {
  describe('seed media (skipped)', () => {
    it.skip(`skipped: run \`pnpm fetch-assets\` to download the live-site photos into data/live-assets/files/ (${missing.length} of ${seeded.length} files missing)`, () => {})
  })
}
