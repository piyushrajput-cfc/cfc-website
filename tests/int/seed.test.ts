import type { CollectionSlug, Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { seed } from '@/seed'

import { closeTestPayload, getTestPayload, resetCollections } from './helpers'

const SLUGS = ['services', 'case-studies', 'testimonials', 'team', 'roles', 'articles', 'jobs'] as const

describe('seed', () => {
  let payload: Payload

  const count = async (collection: CollectionSlug, where = {}) =>
    (await payload.count({ collection, where, overrideAccess: true })).totalDocs
  const counts = async () => Object.fromEntries(await Promise.all(SLUGS.map(async (s) => [s, await count(s)])))

  beforeAll(async () => {
    payload = await getTestPayload()
    await resetCollections(payload, [...SLUGS])
    await payload.updateGlobal({ slug: 'site-settings', data: { tagline: 'leftover test tagline' }, overrideAccess: true })
  })
  afterAll(async () => {
    await resetCollections(payload, [...SLUGS])
    await closeTestPayload()
  })

  it('loads the brief content and is safe to run twice', async () => {
    await seed(payload)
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

    const settings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: true })
    expect(settings.phoneHref).toBe('tel:+18652108012')
    expect(settings.tagline).toBe('We Renovate Homes')

    await seed(payload)
    expect(await counts()).toEqual(first)

    const jobs = await payload.find({ collection: 'jobs', depth: 1, overrideAccess: true })
    const oak = jobs.docs.find((j) => j.jobId === 'sample-oak-grove')!
    expect(typeof oak.caseStudy === 'object' && oak.caseStudy?.slug).toBe('oak-grove-infill')
  })
})
