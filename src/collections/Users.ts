import type { CollectionConfig, FieldAccess } from 'payload'

import { isAdmin, isAdminOrFirstUser, isAdminOrFirstUserField, isAdminOrSelf, roleForNewUser } from '@/access/roles'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
  },
  auth: true,
  access: {
    create: isAdminOrFirstUser,
    read: isAdminOrSelf,
    update: isAdminOrSelf,
    delete: isAdmin,
  },
  hooks: {
    beforeValidate: [
      async ({ data, operation, req }) => {
        if (operation !== 'create' || !data) return data
        const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true })
        return { ...data, role: roleForNewUser(totalDocs === 0, data.role) }
      },
    ],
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
