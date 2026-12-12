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
  ],
  // Local-disk folder (development). Tests point MEDIA_STATIC_DIR elsewhere so they never share files with the dev `media/` folder.
  upload: { staticDir: process.env.MEDIA_STATIC_DIR || 'media' },
}
