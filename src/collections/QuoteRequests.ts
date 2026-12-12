import type { CollectionConfig } from 'payload'

import { isAdmin } from '@/access/roles'

/** Contains personal data: only admins may read it. The quote form writes through the Local API with overrideAccess. */
export const QuoteRequests: CollectionConfig = {
  slug: 'quote-requests',
  timestamps: true,
  admin: {
    useAsTitle: 'communityName',
    defaultColumns: ['createdAt', 'communityName', 'name', 'sentToBuildertrend'],
    hidden: ({ user }) => user?.role !== 'admin',
  },
  access: {
    read: isAdmin,
    create: () => false,
    update: isAdmin,
    delete: isAdmin,
  },
  fields: [
    { name: 'communityName', type: 'text' },
    { name: 'city', type: 'text' },
    { name: 'state', type: 'text' },
    {
      name: 'services',
      type: 'select',
      hasMany: true,
      options: ['renovation', 'sourcing-set', 'infrastructure', 'skirting-decks', 'storm-response', 'other'],
    },
    { name: 'homesOrLots', type: 'text' },
    { name: 'timeline', type: 'text' },
    { name: 'name', type: 'text' },
    { name: 'role', type: 'text' },
    { name: 'email', type: 'email' },
    { name: 'phone', type: 'text' },
    { name: 'notes', type: 'textarea' },
    { name: 'emailSent', type: 'checkbox' },
    { name: 'sentToBuildertrend', type: 'checkbox', defaultValue: false },
  ],
}
