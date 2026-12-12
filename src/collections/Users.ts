import type { CollectionConfig, FieldAccess } from 'payload'

import { isAdmin, isAdminOrEditor, isAdminOrFirstUser, isAdminOrFirstUserField } from '@/access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  access: {
    create: isAdminOrFirstUser,
    read: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    {
      name: 'role',
      type: 'select',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Admin', value: 'admin' },
        { label: 'Editor', value: 'editor' },
      ],
      access: {
        create: isAdminOrFirstUserField,
        update: isAdmin as FieldAccess,
      },
    },
  ],
  versions: false,
}
