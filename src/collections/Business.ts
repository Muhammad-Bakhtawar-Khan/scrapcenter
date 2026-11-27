import type { CollectionConfig } from 'payload'
import { invalidateContent } from './Content'

export const Business: CollectionConfig = {
  slug: 'business',
  admin: { useAsTitle: 'name', group: 'Website' },
  access: {
    read: () => true,
    create: ({ req }) => !!req.user,
    update: ({ req }) => !!req.user,
    delete: ({ req }) => !!req.user,
  },
  hooks: {
    afterChange: [
      ({ doc }) => {
        invalidateContent()
        return doc
      },
    ],
    afterDelete: [
      ({ doc }) => {
        invalidateContent()
        return doc
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'name' },
    {
      name: 'phone',
      type: 'text',
      validate: (v: string | null | undefined) =>
        !v ||
        /^\+[1-9]\d{7,14}$/.test(v) ||
        'Use an international number, e.g. +92 followed by the number.',
    },
    {
      name: 'whatsapp',
      type: 'text',
      validate: (v: string | null | undefined) =>
        !v || /^\+[1-9]\d{7,14}$/.test(v) || 'Use an international number beginning with +.',
    },
    { name: 'address', type: 'textarea' },
    { name: 'hours', type: 'textarea' },
    { name: 'tagline', type: 'text' },
    { name: 'displayPhone', type: 'text' },
    { name: 'directionsURL', type: 'text' },
    { name: 'ownerConfirmed', type: 'checkbox', defaultValue: false },
    { name: 'confirmedAt', type: 'date' },
    {
      name: 'purchasedMaterials',
      type: 'relationship',
      relationTo: 'content',
      hasMany: true,
      filterOptions: { category: { equals: 'material' } },
    },
    {
      name: 'serviceAreas',
      type: 'relationship',
      relationTo: 'content',
      hasMany: true,
      filterOptions: { category: { equals: 'location' } },
    },
  ],
}
