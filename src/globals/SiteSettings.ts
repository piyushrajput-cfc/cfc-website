import type { GlobalConfig } from 'payload'

import { anyone, isAdminOrEditor } from '@/access/roles'
import { SERVICE_SLUGS } from '@/lib/service-types'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: {
    read: anyone,
    update: isAdminOrEditor,
  },
  fields: [
    { name: 'phone', type: 'text' },
    { name: 'phoneHref', type: 'text' },
    { name: 'email', type: 'email' },
    { name: 'address', type: 'text' },
    { name: 'linkedinUrl', type: 'text' },
    { name: 'tagline', type: 'text' },
    { name: 'purpose', type: 'textarea' },
    {
      name: 'stats',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'y2024', type: 'number' },
        { name: 'y2025', type: 'number' },
        { name: 'y2025IsYearToDate', type: 'checkbox', defaultValue: false },
      ],
    },
    {
      name: 'whyCfc',
      type: 'array',
      fields: [
        { name: 'heading', type: 'text', required: true },
        { name: 'body', type: 'textarea' },
      ],
    },
    {
      name: 'values',
      type: 'array',
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'line', type: 'text' },
      ],
    },
    {
      name: 'problems',
      type: 'array',
      fields: [
        { name: 'sentence', type: 'text', required: true },
        { name: 'serviceSlug', type: 'select', options: [...SERVICE_SLUGS] },
        { name: 'anchor', type: 'text' },
      ],
    },
    {
      name: 'trust',
      type: 'array',
      fields: [
        { name: 'label', type: 'text', required: true },
        { name: 'detail', type: 'text' },
      ],
    },
    { name: 'crewCallout', type: 'textarea' },
    { name: 'buildertrendLeadFormEmbed', type: 'code', admin: { language: 'html' } },
    { name: 'buildertrendPortalUrl', type: 'text' },
    { name: 'paycomJobsUrl', type: 'text' },
  ],
}
