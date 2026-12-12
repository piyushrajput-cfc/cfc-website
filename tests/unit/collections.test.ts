import { describe, expect, it } from 'vitest'

import config from '@/payload.config'

type AnyField = { name?: string; type?: string; required?: boolean; defaultValue?: unknown; fields?: AnyField[] }

const getConfig = async () => await config

const slugs = ['media', 'pages', 'services', 'case-studies', 'testimonials', 'team', 'roles', 'articles']

describe('content collections', () => {
  it('registers all eight slugs', async () => {
    const c = await getConfig()
    const have = c.collections.map((col) => col.slug)
    for (const slug of slugs) expect(have).toContain(slug)
  })

  it('media requires alt text', async () => {
    const c = await getConfig()
    const media = c.collections.find((col) => col.slug === 'media')!
    const alt = (media.fields as AnyField[]).find((f) => f.name === 'alt')
    expect(alt?.required).toBe(true)
  })

  it('services.items has heading, body and anchor', async () => {
    const c = await getConfig()
    const services = c.collections.find((col) => col.slug === 'services')!
    const items = (services.fields as AnyField[]).find((f) => f.name === 'items')
    expect(items?.fields?.map((f) => f.name)).toEqual(expect.arrayContaining(['heading', 'body', 'anchor']))
  })

  it('services.stepsConfirmed defaults to false', async () => {
    const c = await getConfig()
    const services = c.collections.find((col) => col.slug === 'services')!
    const f = (services.fields as AnyField[]).find((x) => x.name === 'stepsConfirmed')
    expect(f?.type).toBe('checkbox')
    expect(f?.defaultValue).toBe(false)
  })

  it('pages, services, case-studies and articles have drafts', async () => {
    const c = await getConfig()
    for (const slug of ['pages', 'services', 'case-studies', 'articles']) {
      const col = c.collections.find((x) => x.slug === slug)!
      expect(col.versions && col.versions.drafts, slug).toBeTruthy()
    }
  })
})
