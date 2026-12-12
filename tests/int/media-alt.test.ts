import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { closeTestPayload, getTestPayload, resetCollections } from './helpers'

// 1x1 transparent PNG
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
)
const file = (name: string) => ({ data: PNG, mimetype: 'image/png', name, size: PNG.length })

describe('media alt text', () => {
  beforeAll(async () => {
    delete process.env.BLOB_READ_WRITE_TOKEN
    await resetCollections(await getTestPayload(), ['media'])
  })
  afterAll(async () => {
    await resetCollections(await getTestPayload(), ['media'])
    await closeTestPayload()
  })

  it('rejects a media upload without alt', async () => {
    const payload = await getTestPayload()
    await expect(
      payload.create({ collection: 'media', data: {} as never, file: file('no-alt.png') }),
    ).rejects.toThrow()
  })

  it('accepts a media upload with alt', async () => {
    const payload = await getTestPayload()
    const doc = await payload.create({
      collection: 'media',
      data: { alt: 'Test pixel' },
      file: file('with-alt.png'),
    })
    expect(doc.alt).toBe('Test pixel')
  })
})
