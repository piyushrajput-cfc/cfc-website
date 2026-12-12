import { describe, expect, it } from 'vitest'

import { crossCheck, isUsableAlt } from '../../src/lib/asset-checks'

describe('isUsableAlt', () => {
  it.each([
    ['', 'a.jpg'],
    ['   ', 'a.jpg'],
    ['Before', 'a.jpg'],
    ['after', 'a.jpg'],
    ['IMG_1143-scaled.jpg', 'IMG_1143-scaled.jpg'],
    ['some-photo-name.png', 'other.png'],
    ['fourteen chars', 'a.jpg'],
  ])('rejects %j', (alt, file) => {
    expect(isUsableAlt(alt, file)).toBe(false)
  })

  it('accepts a real sentence', () => {
    expect(isUsableAlt('Kitchen of Project #408 after renovation with new cabinets', 'a.jpg')).toBe(true)
  })

  it('rejects non-strings', () => {
    expect(isUsableAlt(undefined as unknown as string, 'a.jpg')).toBe(false)
  })
})

describe('crossCheck', () => {
  const manifest = [
    { file: 'logo.png', kind: 'logo' },
    { file: 'a.jpg', kind: 'portfolio' },
    { file: 'b.jpg', kind: 'portfolio' },
  ]

  it('lists manifest files missing from disk and disk files not in the manifest', () => {
    const r = crossCheck(manifest, ['logo.png', 'a.jpg', 'stray.jpg', '_structure.json'])
    expect(r.missing).toEqual(['b.jpg'])
    expect(r.unlisted).toEqual(['stray.jpg'])
    expect(r.ok).toBe(true)
  })

  it('is not ok when the logo is missing', () => {
    expect(crossCheck(manifest, ['a.jpg', 'b.jpg']).ok).toBe(false)
  })

  it('is not ok when every photo is missing', () => {
    expect(crossCheck(manifest, ['logo.png']).ok).toBe(false)
  })
})
