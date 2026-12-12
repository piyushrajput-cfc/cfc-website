import { expect, test } from '@playwright/test'

const LEGACY: [string, string][] = [
  ['/home-renovation-services/infrastructure', '/services/infrastructure'],
  ['/home-renovation-services/home-inventory', '/services/home-inventory'],
  ['/home-renovation-services', '/services'],
  ['/portfolio', '/projects'],
  ['/testimonials', '/reviews'],
  ['/career', '/careers'],
  ['/news', '/insights'],
]

// Destination pages do not exist yet, so never follow redirects.
for (const [from, to] of LEGACY) {
  for (const path of [from, `${from}/`]) {
    test(`${path} -> 301 ${to}`, async ({ request }) => {
      const res = await request.get(path, { maxRedirects: 0 })
      expect(res.status()).toBe(301)
      expect(new URL(res.headers()['location'], 'http://x').pathname).toBe(to)
    })
  }
}

test('query string is preserved on the trailing-slash form', async ({ request }) => {
  const res = await request.get('/portfolio/?utm_source=x', { maxRedirects: 0 })
  expect(res.status()).toBe(301)
  const loc = new URL(res.headers()['location'], 'http://x')
  expect(loc.pathname).toBe('/projects')
  expect(loc.search).toBe('?utm_source=x')
})

test('query string is preserved on the plain form', async ({ request }) => {
  const res = await request.get('/portfolio?utm_source=x', { maxRedirects: 0 })
  expect(res.status()).toBe(301)
  const loc = new URL(res.headers()['location'], 'http://x')
  expect(loc.pathname).toBe('/projects')
  expect(loc.search).toBe('?utm_source=x')
})

test('/careers is not redirected', async ({ request }) => {
  const res = await request.get('/careers', { maxRedirects: 0 })
  expect(res.status()).not.toBe(301)
  expect(res.headers()['location'] ?? '').not.toContain('/careers')
})

test('/newsletter is not caught by /news', async ({ request }) => {
  const res = await request.get('/newsletter', { maxRedirects: 0 })
  expect(res.status()).not.toBe(301)
  expect(res.headers()['location'] ?? '').not.toContain('/insights')
})

test('/admin and /api still behave', async ({ request }) => {
  const admin = await request.get('/admin', { maxRedirects: 0 })
  expect(admin.status()).toBeLessThan(400)
  const api = await request.get('/api/users/me', { maxRedirects: 0 })
  expect(api.status()).toBeLessThan(400)
})
