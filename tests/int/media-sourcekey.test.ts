import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { closeTestPayload, getTestPayload, resetCollections } from './helpers'

const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
)
const file = (name: string) => ({ data: PNG, mimetype: 'image/png', name, size: PNG.length })

describe('media sourceKey', () => {
  let payload: Payload
  let as: { user: Record<string, unknown>; overrideAccess: false }

  beforeAll(async () => {
    payload = await getTestPayload()
    await resetCollections(payload, ['media', 'users'])
    const editor = await payload.create({
      collection: 'users',
      data: { email: 'media-editor@example.test', password: 'test-pass-2', role: 'editor' },
    })
    as = { user: { ...editor, collection: 'users' }, overrideAccess: false }
  })
  afterAll(async () => {
    await resetCollections(payload, ['media', 'users'])
    await closeTestPayload()
  })

  it('an editor cannot set sourceKey on create', async () => {
    const doc = await payload.create({
      collection: 'media',
      data: { alt: 'Editor upload', sourceKey: 'CFC-Logo-Orange.png' },
      file: file('editor-create.png'),
      ...as,
    } as never)
    const stored = await payload.findByID({ collection: 'media', id: (doc as { id: number }).id, overrideAccess: true })
    expect(stored.sourceKey ?? null).toBeNull()
  })

  it('an editor cannot change sourceKey on update', async () => {
    const seeded = await payload.create({
      collection: 'media',
      data: { alt: 'Seeded upload', sourceKey: 'seeded-key.png' },
      file: file('seeded.png'),
      overrideAccess: true,
    })
    await payload.update({
      collection: 'media',
      id: seeded.id,
      data: { alt: 'Edited alt text', sourceKey: 'hijacked.png' },
      ...as,
    } as never)
    const stored = await payload.findByID({ collection: 'media', id: seeded.id, overrideAccess: true })
    expect(stored.alt).toBe('Edited alt text')
    expect(stored.sourceKey).toBe('seeded-key.png')
  })
})
