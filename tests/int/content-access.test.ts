import type { Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { closeTestPayload, getTestPayload, resetCollections } from './helpers'

type TestUser = Awaited<ReturnType<Payload['create']>> & { collection?: string }

describe('content access (services)', () => {
  let payload: Payload
  let admin: TestUser
  let editor: TestUser
  let publishedId: number | string

  beforeAll(async () => {
    payload = await getTestPayload()
    await resetCollections(payload, ['services', 'users'])
    admin = (await payload.create({
      collection: 'users',
      data: { email: 'admin@example.test', password: 'test-pass-1', role: 'admin' },
    })) as TestUser
    editor = (await payload.create({
      collection: 'users',
      data: { email: 'editor@example.test', password: 'test-pass-2', role: 'editor' },
    })) as TestUser
    const pub = await payload.create({
      collection: 'services',
      data: { title: 'Published', slug: 'published-svc', _status: 'published' },
    })
    publishedId = pub.id
    await payload.create({
      collection: 'services',
      data: { title: 'Draft', slug: 'draft-svc', _status: 'draft' },
    })
  })
  afterAll(async () => {
    await resetCollections(payload, ['services', 'users'])
    await closeTestPayload()
  })

  const as = (u: TestUser) => ({ user: { ...u, collection: 'users' as const }, overrideAccess: false })

  it('anonymous find sees the published doc and not the draft', async () => {
    const res = await payload.find({ collection: 'services', overrideAccess: false, draft: true })
    const slugs = res.docs.map((d) => d.slug)
    expect(slugs).toContain('published-svc')
    expect(slugs).not.toContain('draft-svc')
  })

  it('anonymous create is refused', async () => {
    await expect(
      payload.create({
        collection: 'services',
        data: { title: 'X', slug: 'x-anon' },
        overrideAccess: false,
      }),
    ).rejects.toThrow()
  })

  let editorDocId: number | string
  it('editor can create', async () => {
    const doc = await payload.create({
      collection: 'services',
      data: { title: 'By editor', slug: 'by-editor', _status: 'published' },
      ...as(editor),
    })
    editorDocId = doc.id
    expect(doc.slug).toBe('by-editor')
  })

  it('editor cannot delete', async () => {
    await expect(
      payload.delete({ collection: 'services', id: editorDocId, ...as(editor) }),
    ).rejects.toThrow()
    const still = await payload.findByID({ collection: 'services', id: editorDocId })
    expect(still.id).toBe(editorDocId)
  })

  it('admin can delete', async () => {
    await payload.delete({ collection: 'services', id: publishedId, ...as(admin) })
    await expect(payload.findByID({ collection: 'services', id: publishedId })).rejects.toThrow()
  })
})
