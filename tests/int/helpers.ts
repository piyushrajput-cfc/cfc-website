import { getPayload, type CollectionSlug, type Payload } from 'payload'

import config from '@/payload.config'

import { assertTestDatabase } from './assert-test-database'

let cached: Promise<Payload> | undefined

/**
 * One Payload instance per test file. The Postgres adapter pushes the schema to
 * DATABASE_URL on init (push is on outside production), so the guard runs first:
 * only databases named *_test are allowed. `pnpm test:int` points it at cfc_website_test.
 */
export const getTestPayload = (): Promise<Payload> => {
  assertTestDatabase(process.env.DATABASE_URL)
  cached ??= getPayload({ config })
  return cached
}

/** Close the database pool; call from afterAll in each test file. */
export const closeTestPayload = async (): Promise<void> => {
  if (!cached) return
  const payload = await cached
  cached = undefined
  await payload.destroy()
}

/** Delete every document in the given collections. Auth collections are cleared too. */
export const resetCollections = async (payload: Payload, slugs: CollectionSlug[]): Promise<void> => {
  for (const collection of slugs) {
    await payload.delete({ collection, where: { id: { exists: true } }, overrideAccess: true })
  }
}
