import { expect, test } from '@playwright/test'

test('home renders', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Community First Construction')
})
test('admin renders', async ({ page }) => {
  const res = await page.goto('/admin')
  expect(res?.status()).toBeLessThan(400)
})
