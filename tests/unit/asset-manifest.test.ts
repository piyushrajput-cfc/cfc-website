import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'

import { isUsableAlt } from '../../src/lib/asset-checks'

const dir = path.resolve(__dirname, '../../data/live-assets')
const readJson = (name: string) => JSON.parse(readFileSync(path.join(dir, name), 'utf8'))

type Entry = {
  file: string
  sourceUrl: string
  kind: 'logo' | 'portfolio' | 'other'
  project?: '377' | '408' | 'abr-14'
  pair?: number
  side?: 'before' | 'after'
  alt: string
  hold?: boolean
  holdReason?: string
}

describe('live-asset manifest', () => {
  const manifest = readJson('manifest.json') as Entry[]

  it('is a non-empty list with unique files and a logo', () => {
    expect(manifest.length).toBeGreaterThan(0)
    expect(new Set(manifest.map((e) => e.file)).size).toBe(manifest.length)
    expect(manifest.some((e) => e.kind === 'logo')).toBe(true)
  })

  it('has meaningful alt text on every entry', () => {
    for (const e of manifest) expect(isUsableAlt(e.alt, e.file), e.file).toBe(true)
  })

  it('gives every held entry a reason', () => {
    const held = manifest.filter((e) => e.hold)
    expect(held.length).toBeGreaterThan(0)
    for (const e of held) expect((e.holdReason ?? '').length, e.file).toBeGreaterThan(10)
  })

  it('gives every portfolio entry a known project', () => {
    for (const e of manifest.filter((m) => m.kind === 'portfolio')) {
      expect(['377', '408', 'abr-14'], e.file).toContain(e.project)
    }
  })

  it('has pair and side together or not at all', () => {
    for (const e of manifest) {
      expect(e.pair === undefined, e.file).toBe(e.side === undefined)
      if (e.pair !== undefined) {
        expect(Number.isInteger(e.pair) && e.pair > 0, e.file).toBe(true)
        expect(['before', 'after'], e.file).toContain(e.side)
      }
    }
  })

  it('has each pair complete: one before and one after', () => {
    const groups = new Map<string, string[]>()
    for (const e of manifest.filter((m) => m.pair !== undefined)) {
      const key = `${e.project}#${e.pair}`
      groups.set(key, [...(groups.get(key) ?? []), e.side!])
    }
    for (const [key, sides] of groups) expect(sides.sort(), key).toEqual(['after', 'before'])
  })

  it('has brand colours as two valid 6-digit hex values', () => {
    const brand = readJson('brand.json')
    expect(brand.orange).toMatch(/^#[0-9a-fA-F]{6}$/)
    expect(brand.charcoal).toMatch(/^#[0-9a-fA-F]{6}$/)
    expect(typeof brand.source).toBe('string')
  })
})
