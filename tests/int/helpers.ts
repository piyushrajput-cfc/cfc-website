import { getPayload, type Payload } from 'payload'

import config from '@/payload.config'

let cached: Promise<Payload> | undefined

/**
 * One Payload instance per test file. The Postgres adapter pushes the schema to
 * DATABASE_URL on init (push is on outside production), so the test database
 * always matches the current collections. `pnpm test:int` points it at cfc_website_test.
 */
export const getTestPayload = (): Promise<Payload> => {
  cached ??= getPayload({ config })
  return cached
}

/** Delete every document in the given collections. Auth collections are cleared too. */
export const resetCollections = async (payload: Payload, slugs: string[]): Promise<void> => {
  for (const collection of slugs) {
    await payload.delete({
      collection: collection as never,
      where: { id: { exists: true } },
      overrideAccess: true,
    })
  }
}
