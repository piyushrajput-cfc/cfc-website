import { describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { buildStoragePlugins } from '@/lib/storage-plugins'

describe('storage plugins', () => {
  it('has no storage plugin without a token', () => {
    expect(buildStoragePlugins(undefined)).toEqual([])
    expect(buildStoragePlugins('')).toEqual([])
  })

  it('adds the Blob storage plugin when a token is set', () => {
    expect(buildStoragePlugins('vercel_blob_rw_test_token')).toHaveLength(1)
  })

  it('the test setup clears the Blob and Resend secrets before the config is built', async () => {
    expect(process.env.BLOB_READ_WRITE_TOKEN).toBeUndefined()
    expect(process.env.RESEND_API_KEY).toBeUndefined()
    const c = await config
    const media = c.collections.find((col) => col.slug === 'media')!
    expect(typeof media.upload === 'object' && media.upload.adapter).toBeFalsy()
  })
})
