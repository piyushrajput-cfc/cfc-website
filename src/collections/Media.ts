import type { CollectionConfig } from 'payload'

import { anyone, isAdmin, isAdminOrEditor } from '@/access/roles'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    {
      // Stable key for seeded uploads (the manifest file name). Payload may rename a stored file
      // when the name is already taken, so the seed looks media up by this instead of `filename`.
      name: 'sourceKey',
      type: 'text',
      unique: true,
      index: true,
      // Only the seed (Local API with overrideAccess) writes this; editors must not through the REST API.
      access: { create: () => false, update: () => false },
      admin: { hidden: true, readOnly: true },
    },
  ],
  // Local-disk folder (development). Tests point MEDIA_STATIC_DIR elsewhere so they never share files with the dev `media/` folder.
  upload: { staticDir: process.env.MEDIA_STATIC_DIR || 'media' },
}
