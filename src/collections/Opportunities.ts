import type { CollectionConfig } from 'payload'

const staff = ({ req }: { req: { user?: unknown } }) => !!req.user

export const Opportunities: CollectionConfig = {
  slug: 'opportunities',
  admin: {
    useAsTitle: 'keyword',
    group: 'Search architecture',
    defaultColumns: ['keyword', 'proposedURL', 'category', 'reviewStatus'],
  },
  access: { read: staff, create: staff, update: staff, delete: staff },
  fields: [
    { name: 'keyword', type: 'text', required: true },
    { name: 'proposedURL', type: 'text', required: true, unique: true },
    { name: 'category', type: 'text', required: true },
    {
      name: 'intent',
      type: 'select',
      options: ['transactional', 'informational', 'local', 'navigational'],
      required: true,
    },
    { name: 'material', type: 'text' },
    { name: 'locality', type: 'text' },
    { name: 'language', type: 'select', options: ['en', 'ur', 'roman-ur'], defaultValue: 'en' },
    {
      name: 'reviewStatus',
      type: 'select',
      options: ['unresearched', 'researching', 'consolidate', 'approved', 'rejected'],
      defaultValue: 'unresearched',
    },
    { name: 'canonicalDestination', type: 'relationship', relationTo: 'content' },
    { name: 'evidenceURL', type: 'text' },
    { name: 'researchedAt', type: 'date' },
    { name: 'distinctValue', type: 'textarea' },
    { name: 'notes', type: 'textarea' },
  ],
}

export const Research: CollectionConfig = {
  slug: 'research',
  admin: { useAsTitle: 'name', group: 'Search architecture' },
  access: { read: staff, create: staff, update: staff, delete: staff },
  fields: [
    { name: 'name', type: 'text', required: true },
    {
      name: 'kind',
      type: 'select',
      options: ['competitor', 'locality', 'reference', 'customer-question'],
    },
    { name: 'url', type: 'text' },
    { name: 'researchedAt', type: 'date' },
    { name: 'location', type: 'text' },
    { name: 'services', type: 'textarea' },
    { name: 'keywords', type: 'textarea' },
    { name: 'landingPages', type: 'textarea' },
    { name: 'contentCategories', type: 'textarea' },
    { name: 'internalLinking', type: 'textarea' },
    { name: 'backlinkOpportunities', type: 'textarea' },
    { name: 'contentGaps', type: 'textarea' },
    { name: 'trustSignals', type: 'textarea' },
    { name: 'localPresence', type: 'textarea' },
    { name: 'verificationNotes', type: 'textarea' },
  ],
}
