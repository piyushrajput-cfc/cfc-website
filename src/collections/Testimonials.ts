import type { CollectionConfig } from 'payload'

import { anyone, isAdmin, isAdminOrEditor } from '@/access/roles'

export const Testimonials: CollectionConfig = {
  slug: 'testimonials',
  admin: { useAsTitle: 'name' },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'title', type: 'text' },
    { name: 'company', type: 'text' },
    { name: 'quote', type: 'richText' },
    { name: 'shortQuote', type: 'textarea' },
    { name: 'youtubeId', type: 'text' },
    { name: 'featured', type: 'checkbox' },
  ],
}
