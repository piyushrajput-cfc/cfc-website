import type { CollectionSlug, DataFromCollectionSlug, Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

import { seed } from '@/seed'

import { closeTestPayload, getTestPayload, resetCollections } from './helpers'

const SLUGS = ['services', 'case-studies', 'testimonials', 'team', 'roles', 'articles', 'jobs'] as const

describe('seed', () => {
  let payload: Payload

  const count = async (collection: CollectionSlug, where = {}) =>
    (await payload.count({ collection, where, overrideAccess: true })).totalDocs
  const counts = async () => Object.fromEntries(await Promise.all(SLUGS.map(async (s) => [s, await count(s)])))
  const bySlug = async <C extends 'services' | 'case-studies' | 'articles'>(collection: C, slug: string, depth = 0) =>
    (
      await payload.find({
        collection,
        where: { slug: { equals: slug } },
        depth,
        draft: true,
        limit: 1,
        overrideAccess: true,
      })
    ).docs[0]! as DataFromCollectionSlug<C>
  const settings = () => payload.findGlobal({ slug: 'site-settings', overrideAccess: true })

  const reset = async () => {
    await resetCollections(payload, [...SLUGS])
    await payload.updateGlobal({
      slug: 'site-settings',
      data: { phone: null, tagline: 'leftover test tagline', stats: [], problems: [], values: [], whyCfc: [] },
      overrideAccess: true,
    })
  }

  beforeAll(async () => {
    payload = await getTestPayload()
  })
  beforeEach(reset)
  afterAll(async () => {
    await resetCollections(payload, [...SLUGS])
    await closeTestPayload()
  })

  it('loads the brief content and is safe to run twice', async () => {
    await seed(payload, { overwrite: true })
    const first = await counts()
    expect(first).toEqual({
      services: 3,
      'case-studies': 6,
      testimonials: 1,
      team: 3,
      roles: 2,
      articles: 3,
      jobs: 2,
    })
    expect(await count('case-studies', { featured: { equals: true } })).toBe(3)
    expect(await count('articles', { _status: { equals: 'draft' } })).toBe(3)
    const s = await settings()
    expect(s.phoneHref).toBe('tel:+18652108012')
    expect(s.tagline).toBe('We Renovate Homes')

    await seed(payload, { overwrite: true })
    expect(await counts()).toEqual(first)
  })

  it('does not append array rows or lose relationships on a second overwrite run', async () => {
    await seed(payload, { overwrite: true })
    await seed(payload, { overwrite: true })

    expect((await bySlug('services', 'renovation')).items).toHaveLength(6)
    expect((await bySlug('services', 'home-inventory')).items).toHaveLength(5)
    expect((await bySlug('services', 'infrastructure')).items).toHaveLength(5)
    expect((await bySlug('services', 'home-inventory')).steps).toHaveLength(3)

    const s = await settings()
    expect(s.stats).toHaveLength(3)
    expect(s.values).toHaveLength(6)
    expect(s.problems).toHaveLength(5)
    expect(s.whyCfc).toHaveLength(3)

    const oak = await bySlug('case-studies', 'oak-grove-infill', 1)
    expect((oak.relatedServices ?? []).map((r) => (typeof r === 'object' ? r.slug : r))).toEqual(['home-inventory'])

    const jobs = await payload.find({ collection: 'jobs', depth: 1, overrideAccess: true })
    const slugOf = (id: string) => {
      const c = jobs.docs.find((j) => j.jobId === id)!.caseStudy
      return typeof c === 'object' && c ? c.slug : undefined
    }
    expect(slugOf('sample-oak-grove')).toBe('oak-grove-infill')
    expect(slugOf('sample-manteno')).toBe('blank-family-manteno')
  })

  const makeEdits = async () => {
    const article = await bySlug('articles', 'top-5-renovation-mistakes')
    await payload.update({
      collection: 'articles',
      id: article.id,
      data: { _status: 'published' },
      overrideAccess: true,
    })
    const service = await bySlug('services', 'renovation')
    await payload.update({
      collection: 'services',
      id: service.id,
      data: { tagline: 'Edited by an editor', _status: 'published' },
      overrideAccess: true,
    })
    await payload.updateGlobal({ slug: 'site-settings', data: { tagline: 'Edited tagline' }, overrideAccess: true })
  }

  it('default mode keeps CMS edits and fills only what is missing', async () => {
    await seed(payload)
    await makeEdits()
    const team = await payload.find({ collection: 'team', limit: 1, overrideAccess: true })
    await payload.delete({ collection: 'team', id: team.docs[0]!.id, overrideAccess: true })

    await seed(payload)

    expect((await bySlug('articles', 'top-5-renovation-mistakes'))._status).toBe('published')
    expect((await bySlug('services', 'renovation')).tagline).toBe('Edited by an editor')
    expect((await settings()).tagline).toBe('Edited tagline')
    expect(await count('team')).toBe(3)
  })

  it('overwrite mode reverts those edits to the brief', async () => {
    await seed(payload, { overwrite: true })
    await makeEdits()
    await seed(payload, { overwrite: true })

    expect((await bySlug('articles', 'top-5-renovation-mistakes'))._status).toBe('draft')
    expect((await bySlug('services', 'renovation')).tagline).toBeNull()
    expect((await settings()).tagline).toBe('We Renovate Homes')
  })
})
