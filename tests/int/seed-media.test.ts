import { existsSync, readFileSync, readdirSync } from 'node:fs'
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
}[]
const filesDir = path.join(assets, 'files')
const missing = manifest.filter((m) => !existsSync(path.join(filesDir, m.file)))
const haveFiles = existsSync(filesDir) && readdirSync(filesDir).length > 0 && missing.length === 0

// Real pair counts on the live portfolio page (the brief says 5 / 5 / 7; the page matches).
const PAIRS = { 'project-377': 5, 'project-408': 5, 'reno-abr-14': 7 } as const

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
    expect(await count('media')).toBe(manifest.length)
    expect(report.media?.created).toBe(manifest.length)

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
    expect(await count('media')).toBe(manifest.length)
    expect((await study('project-377')).beforeAfterPairs).toHaveLength(5)

    await seed(payload, { overwrite: true })
    await seed(payload, { overwrite: true })
    expect(await count('media')).toBe(manifest.length)
    expect((await study('reno-abr-14')).beforeAfterPairs).toHaveLength(7)
    expect((await study('reno-abr-14')).gallery).toHaveLength(9)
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
    it.skip(`skipped: run \`pnpm fetch-assets\` to download the live-site photos into data/live-assets/files/ (${missing.length} of ${manifest.length} files missing)`, () => {})
  })
}
