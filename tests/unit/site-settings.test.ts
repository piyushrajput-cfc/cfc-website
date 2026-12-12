import { describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { SERVICE_SLUGS } from '@/lib/service-types'

type AnyField = { name?: string; type?: string; options?: unknown[]; fields?: AnyField[] }

const getGlobal = async () => {
  const c = await config
  const g = c.globals?.find((x) => x.slug === 'site-settings')
  expect(g).toBeDefined()
  return g!
}
const field = (fields: AnyField[], name: string) => fields.find((f) => f.name === name)

describe('site-settings global', () => {
  it('has every top-level field', async () => {
    const g = await getGlobal()
    const names = (g.fields as AnyField[]).map((f) => f.name)
    expect(names).toEqual(
      expect.arrayContaining([
        'phone', 'phoneHref', 'email', 'address', 'linkedinUrl', 'tagline', 'purpose',
        'stats', 'whyCfc', 'values', 'problems', 'trust', 'crewCallout',
        'buildertrendLeadFormEmbed', 'buildertrendPortalUrl', 'paycomJobsUrl',
      ]),
    )
  })

  it('stats rows carry label, y2024, y2025 and y2025IsYearToDate', async () => {
    const g = await getGlobal()
    const stats = field(g.fields as AnyField[], 'stats')!
    expect(stats.type).toBe('array')
    expect(stats.fields?.map((f) => f.name)).toEqual(
      expect.arrayContaining(['label', 'y2024', 'y2025', 'y2025IsYearToDate']),
    )
    expect(field(stats.fields!, 'y2024')?.type).toBe('number')
    expect(field(stats.fields!, 'y2025')?.type).toBe('number')
  })

  it('other arrays have their sub-fields and problems.serviceSlug is a select of service slugs', async () => {
    const g = await getGlobal()
    const f = g.fields as AnyField[]
    // Payload appends an `id` field to every array row, so match as a superset.
    const sub = (n: string) => field(f, n)!.fields!.map((x) => x.name).filter((n) => n !== 'id')
    expect(sub('whyCfc')).toEqual(['heading', 'body'])
    expect(sub('values')).toEqual(['name', 'line'])
    expect(sub('problems')).toEqual(['sentence', 'serviceSlug', 'anchor'])
    expect(sub('trust')).toEqual(['label', 'detail'])
    const slug = field(field(f, 'problems')!.fields!, 'serviceSlug')!
    expect(slug.type).toBe('select')
    expect(slug.options).toEqual([...SERVICE_SLUGS])
    expect(field(f, 'buildertrendLeadFormEmbed')?.type).toBe('code')
  })
})
