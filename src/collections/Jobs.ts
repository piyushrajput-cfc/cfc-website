import type { CollectionConfig } from 'payload'

import { isAdmin, isAdminOrEditor } from '@/access/roles'
import { SERVICE_TYPES } from '@/lib/service-types'

export const Jobs: CollectionConfig = {
  slug: 'jobs',
  admin: { useAsTitle: 'jobId', defaultColumns: ['jobId', 'communityName', 'city', 'serviceType', 'published'] },
  access: {
    read: isAdminOrEditor,
    create: isAdminOrEditor,
    update: isAdminOrEditor,
    delete: isAdmin,
  },
  fields: [
    { name: 'jobId', type: 'text', required: true, unique: true, index: true },
    { name: 'communityName', type: 'text' },
    { name: 'showName', type: 'checkbox', defaultValue: false },
    { name: 'city', type: 'text' },
    { name: 'state', type: 'text', minLength: 2, maxLength: 2 },
    { name: 'zip', type: 'text' },
    { name: 'lat', type: 'number' },
    { name: 'lng', type: 'number' },
    { name: 'serviceType', type: 'select', required: true, options: [...SERVICE_TYPES] },
    { name: 'homes', type: 'number' },
    { name: 'completionMonth', type: 'text', admin: { description: 'Format YYYY-MM' } },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    { name: 'caseStudy', type: 'relationship', relationTo: 'case-studies' },
    { name: 'published', type: 'checkbox', defaultValue: true },
  ],
}
