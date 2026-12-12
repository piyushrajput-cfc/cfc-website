import { describe, expect, test } from 'vitest'

import { buildRedirects, LEGACY_REDIRECTS } from '@/redirects'

describe('legacy redirects', () => {
  test('table matches the brief', () => {
    expect(LEGACY_REDIRECTS).toEqual([
      ['/home-renovation-services/infrastructure', '/services/infrastructure'],
      ['/home-renovation-services/home-inventory', '/services/home-inventory'],
      ['/home-renovation-services', '/services'],
      ['/portfolio', '/projects'],
      ['/testimonials', '/reviews'],
      ['/career', '/careers'],
      ['/news', '/insights'],
    ])
  })
  test('every entry is a 301', () => {
    for (const r of buildRedirects()) expect(r.statusCode).toBe(301)
  })
})
