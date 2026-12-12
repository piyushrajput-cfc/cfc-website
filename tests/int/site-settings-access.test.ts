import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { closeTestPayload, getTestPayload, resetCollections } from './helpers'

type TestUser = Awaited<ReturnType<Payload['create']>> & { collection?: string }

describe('site-settings access', () => {
  let payload: Payload
  let editor: TestUser

  beforeAll(async () => {
    payload = await getTestPayload()
    await resetCollections(payload, ['users'])
    editor = (await payload.create({
      collection: 'users',
      data: { email: 'editor@example.test', password: 'test-pass-2', role: 'editor' },
    })) as TestUser
  })
  afterAll(async () => {
    await resetCollections(payload, ['users'])
    await closeTestPayload()
  })

  it('anonymous findGlobal succeeds', async () => {
    const res = await payload.findGlobal({ slug: 'site-settings', overrideAccess: false })
    expect(res).toBeDefined()
  })

  it('anonymous updateGlobal is forbidden', async () => {
    await expect(
      payload.updateGlobal({ slug: 'site-settings', data: { tagline: 'x' }, overrideAccess: false }),
    ).rejects.toThrow(/not allowed to perform this action/i)
  })

  it('editor updateGlobal succeeds', async () => {
    const res = await payload.updateGlobal({
      slug: 'site-settings',
      data: { tagline: 'test tagline' },
      user: { ...editor, collection: 'users' as const },
      overrideAccess: false,
    })
    expect(res.tagline).toBe('test tagline')
  })
})
