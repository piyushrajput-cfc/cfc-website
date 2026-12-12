import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import type { Plugin } from 'payload'

/** Vercel Blob storage for media, only when a token is set; otherwise uploads stay on local disk. */
export const buildStoragePlugins = (token: string | undefined): Plugin[] =>
  token ? [vercelBlobStorage({ collections: { media: true }, token })] : []
