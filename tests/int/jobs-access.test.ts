import { Forbidden, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { closeTestPayload, getTestPayload, resetCollections } from './helpers'

type TestUser = Awaited<ReturnType<Payload['create']>>

describe('jobs access', () => {
  let payload: Payload
  let editor: TestUser

  beforeAll(async () => {
    payload = await getTestPayload()
    await resetCollections(payload, ['jobs', 'users'])
    editor = await payload.create({
      collection: 'users',
      data: { email: 'jobs-editor@example.test', password: 'test-pass-2', role: 'editor' },
    })
    await payload.create({
      collection: 'jobs',
      data: { jobId: 'hidden-1', communityName: 'Secret Community', showName: false, serviceType: 'renovation', published: false },
      overrideAccess: true,
    })
  })
  afterAll(async () => {
    await resetCollections(payload, ['jobs', 'users'])
    await closeTestPayload()
  })

  it('anonymous find is refused with Forbidden', async () => {
    await expect(payload.find({ collection: 'jobs', overrideAccess: false })).rejects.toBeInstanceOf(Forbidden)
  })

  it('anonymous findByID is refused with Forbidden', async () => {
    const { docs } = await payload.find({ collection: 'jobs', overrideAccess: true })
    await expect(
      payload.findByID({ collection: 'jobs', id: docs[0]!.id, overrideAccess: false }),
    ).rejects.toBeInstanceOf(Forbidden)
  })

  it('an editor can find jobs', async () => {
    const res = await payload.find({
      collection: 'jobs',
      user: { ...editor, collection: 'users' as const },
      overrideAccess: false,
    })
    expect(res.docs.map((d) => d.jobId)).toContain('hidden-1')
  })
})
