import { describe, expect, it } from 'vitest'

import { content } from '@/seed/content'

const strings = (v: unknown, out: string[] = []): string[] => {
  if (typeof v === 'string') out.push(v)
  else if (Array.isArray(v)) v.forEach((x) => strings(x, out))
  else if (v && typeof v === 'object') Object.values(v).forEach((x) => strings(x, out))
  return out
}

describe('seed content', () => {
  const settings = content.siteSettings

  it('has the three stats rows, all 2025 year to date', () => {
    expect(settings.stats).toEqual([
      { label: 'Home renovations', y2024: 102, y2025: 99, y2025IsYearToDate: true },
      { label: 'Home sets', y2024: 119, y2025: 78, y2025IsYearToDate: true },
      { label: 'Completed projects', y2024: 221, y2025: 177, y2025IsYearToDate: true },
    ])
  })

  it('has six values including Grit', () => {
    expect(settings.values).toHaveLength(6)
    expect(settings.values).toContainEqual({ name: 'Grit', line: "Git 'er done." })
  })

  it('has five problems and three why-CFC reasons, and an empty trust list', () => {
    expect(settings.problems).toHaveLength(5)
    expect(settings.whyCfc).toHaveLength(3)
    expect(settings.trust).toEqual([])
  })

  it('every problem anchor resolves to a real service item', () => {
    for (const p of settings.problems) {
      const service = content.services.find((s) => s.slug === p.serviceSlug)
      expect(service, p.sentence).toBeDefined()
      if (p.anchor) {
        expect(service!.items.map((i) => i.anchor), p.sentence).toContain(p.anchor)
      }
    }
  })

  it('service item counts are 6 / 5 / 5', () => {
    const count = (slug: string) => content.services.find((s) => s.slug === slug)!.items.length
    expect(count('renovation')).toBe(6)
    expect(count('home-inventory')).toBe(5)
    expect(count('infrastructure')).toBe(5)
  })

  it('services keep steps unconfirmed and faqs empty', () => {
    for (const s of content.services) {
      expect(s.stepsConfirmed).toBe(false)
      expect(s.faqs).toEqual([])
    }
  })

  it('has six case studies, three featured', () => {
    expect(content.caseStudies).toHaveLength(6)
    expect(content.caseStudies.filter((c) => c.featured)).toHaveLength(3)
  })

  it('contains no TODO, Contractor Foreman, or known-bad contact values', () => {
    const all = strings(content)
    for (const bad of ['TODO', 'Contractor Foreman', '1234567890', 'info@communityfirst.com']) {
      expect(all.filter((s) => s.includes(bad)), bad).toEqual([])
    }
  })

  it('the CEO bio does not end with a stray quote', () => {
    const ceo = content.team.find((t) => t.name === 'Sam Hales')!
    expect(ceo.bio!.trim().endsWith('”')).toBe(false)
  })

  it('sample jobs link to their case studies and carry no street address', () => {
    expect(content.jobs.map((j) => j.caseStudySlug)).toEqual(['oak-grove-infill', 'blank-family-manteno'])
    for (const j of content.jobs) expect(Object.keys(j)).not.toContain('street')
  })
})
