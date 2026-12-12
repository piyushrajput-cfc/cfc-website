import type { CollectionConfig } from 'payload'

import { anyone, isAdmin, isAdminOrEditor } from '@/access/roles'

export const Roles: CollectionConfig = {
  slug: 'roles',
  admin: { useAsTitle: 'title' },
  access: {
    read: anyone,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'summary', type: 'textarea' },
    { name: 'paycomUrl', type: 'text' },
    { name: 'active', type: 'checkbox' },
  ],
}
