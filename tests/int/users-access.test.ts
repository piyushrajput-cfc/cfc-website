import { afterAll, beforeEach, describe, expect, it } from 'vitest'

import { closeTestPayload, getTestPayload, resetCollections } from './helpers'

describe('users access', () => {
  beforeEach(async () => {
    await resetCollections(await getTestPayload(), ['users'])
  })
  afterAll(async () => {
    await resetCollections(await getTestPayload(), ['users'])
    await closeTestPayload()
  })

  it('forces the first user to admin even when editor is requested', async () => {
    const payload = await getTestPayload()
    const first = await payload.create({
      collection: 'users',
      data: { email: 'first@example.test', password: 'test-pass-1', role: 'editor' },
    })
    expect(first.role).toBe('admin')
  })

  it('does not let an editor promote themself', async () => {
    const payload = await getTestPayload()
    await payload.create({
      collection: 'users',
      data: { email: 'admin@example.test', password: 'test-pass-1', role: 'admin' },
    })
    const editor = await payload.create({
      collection: 'users',
      data: { email: 'editor@example.test', password: 'test-pass-2', role: 'editor' },
      overrideAccess: true,
    })
    expect(editor.role).toBe('editor')
    await payload.update({
      collection: 'users',
      id: editor.id,
      data: { role: 'admin' },
      user: { ...editor, collection: 'users' },
      overrideAccess: false,
    })
    const after = await payload.findByID({ collection: 'users', id: editor.id, overrideAccess: true })
    expect(after.role).toBe('editor')
  })

  it('lets an editor find only themself', async () => {
    const payload = await getTestPayload()
    await payload.create({
      collection: 'users',
      data: { email: 'admin@example.test', password: 'test-pass-1', role: 'admin' },
    })
    const editor = await payload.create({
      collection: 'users',
      data: { email: 'editor@example.test', password: 'test-pass-2', role: 'editor' },
      overrideAccess: true,
    })
    const found = await payload.find({
      collection: 'users',
      user: { ...editor, collection: 'users' },
      overrideAccess: false,
    })
    expect(found.docs.map((d) => d.id)).toEqual([editor.id])
  })
})
