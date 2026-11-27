import type { CollectionConfig } from 'payload'
import { invalidateContent } from './Content'

const categories = [
  'general',
  'business',
  'services',
  'materials',
  'industrial',
  'pricing',
  'process',
  'comparisons',
  'beginner',
  'advanced',
  'troubleshooting',
  'locations',
] as const

export const KnowledgeQuestions: CollectionConfig = {
  slug: 'knowledge-questions',
  admin: {
    useAsTitle: 'question',
    group: 'Website',
    defaultColumns: ['question', 'category', '_status', 'approved'],
  },
  orderable: true,
  versions: { drafts: true },
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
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
    { name: 'question', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'question' },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: [...categories],
      admin: { position: 'sidebar' },
    },
    { name: 'subcategory', type: 'text', index: true },
    {
      name: 'difficulty',
      type: 'select',
      options: ['beginner', 'intermediate', 'advanced'],
      defaultValue: 'beginner',
      admin: { position: 'sidebar' },
    },
    { name: 'answer', type: 'textarea', required: true },
    {
      name: 'spokenVariant',
      type: 'text',
      admin: { description: 'Optional natural-language voice-search version of the question.' },
    },
    { name: 'relatedPage', type: 'relationship', relationTo: 'content', maxDepth: 1 },
    {
      name: 'entries',
      type: 'array',
      maxRows: 100,
      admin: {
        description:
          'A bounded category set keeps the 1,000-answer library fast to seed and practical to edit.',
      },
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
        { name: 'subcategory', type: 'text' },
        { name: 'spokenVariant', type: 'text' },
        {
          name: 'difficulty',
          type: 'select',
          options: ['beginner', 'intermediate', 'advanced'],
          defaultValue: 'beginner',
        },
        { name: 'relatedPage', type: 'relationship', relationTo: 'content', maxDepth: 1 },
      ],
    },
    {
      name: 'sources',
      type: 'array',
      fields: [
        { name: 'label', type: 'text' },
        { name: 'url', type: 'text' },
      ],
    },
    { name: 'approved', type: 'checkbox', defaultValue: false, admin: { position: 'sidebar' } },
    { name: 'verifiedAt', type: 'date', admin: { position: 'sidebar' } },
  ],
}
