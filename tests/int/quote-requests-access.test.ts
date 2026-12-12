import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { closeTestPayload, getTestPayload, resetCollections } from './helpers'

type TestUser = Awaited<ReturnType<Payload['create']>> & { collection?: string }

const FORBIDDEN = /not allowed to perform this action/i

describe('quote request access', () => {
  let payload: Payload
  let admin: TestUser
  let editor: TestUser
  let quoteId: number | string

  beforeAll(async () => {
    payload = await getTestPayload()
    await resetCollections(payload, ['quote-requests', 'users'])
    admin = (await payload.create({
      collection: 'users',
      data: { email: 'admin@example.test', password: 'test-pass-1', role: 'admin' },
    })) as TestUser
    editor = (await payload.create({
      collection: 'users',
      data: { email: 'editor@example.test', password: 'test-pass-2', role: 'editor' },
    })) as TestUser
    const q = await payload.create({
      collection: 'quote-requests',
      data: { communityName: 'Test Community', name: 'Test Person', email: 'person@example.test' },
      overrideAccess: true,
    })
    quoteId = q.id
  })
  afterAll(async () => {
    await resetCollections(payload, ['quote-requests', 'users'])
    await closeTestPayload()
  })

  const as = (u: TestUser) => ({ user: { ...u, collection: 'users' as const }, overrideAccess: false })

  it('editor find returns nothing or is forbidden', async () => {
    let docs = 0
    try {
      const res = await payload.find({ collection: 'quote-requests', ...as(editor) })
      docs = res.docs.length
    } catch (e) {
      expect((e as Error).message).toMatch(FORBIDDEN)
    }
    expect(docs).toBe(0)
  })

  it('anonymous find returns nothing or is forbidden', async () => {
    let docs = 0
    try {
      const res = await payload.find({ collection: 'quote-requests', overrideAccess: false })
      docs = res.docs.length
    } catch (e) {
      expect((e as Error).message).toMatch(FORBIDDEN)
    }
    expect(docs).toBe(0)
  })

  it('admin find returns the one document', async () => {
    const res = await payload.find({ collection: 'quote-requests', ...as(admin) })
    expect(res.docs).toHaveLength(1)
  })

  it('anonymous create is forbidden', async () => {
    await expect(
      payload.create({
        collection: 'quote-requests',
        data: { name: 'Anon' },
        overrideAccess: false,
      }),
    ).rejects.toThrow(FORBIDDEN)
  })

  it('editor cannot update', async () => {
    await expect(
      payload.update({ collection: 'quote-requests', id: quoteId, data: { notes: 'x' }, ...as(editor) }),
    ).rejects.toThrow(FORBIDDEN)
  })

  it('editor cannot delete', async () => {
    await expect(
      payload.delete({ collection: 'quote-requests', id: quoteId, ...as(editor) }),
    ).rejects.toThrow(FORBIDDEN)
    const still = await payload.findByID({ collection: 'quote-requests', id: quoteId })
    expect(still.id).toBe(quoteId)
  })
})
