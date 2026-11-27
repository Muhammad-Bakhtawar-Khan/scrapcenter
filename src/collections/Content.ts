import type { CollectionConfig } from 'payload'
import { revalidateTag } from 'next/cache'

export function invalidateContent() {
  try {
    // All list/detail reads share this tag, covering old slugs and media references.
    revalidateTag('public-content', { expire: 0 })
  } catch (error) {
    if (
      !/static generation store|incremental cache|incrementalCache|request scope/i.test(
        String(error),
      )
    )
      throw error
    // CLI writes have no Next.js cache store; the next build reads the new data.
  }
}

export const Content: CollectionConfig = {
  slug: 'content',
  admin: {
    useAsTitle: 'title',
    group: 'Website',
    defaultColumns: ['title', 'category', '_status', 'approved'],
  },
  versions: { drafts: true },
  access: {
    read: ({ req }) => (req.user ? true : { _status: { equals: 'published' } }),
    create: ({ req }) => !!req.user,
    update: ({ req }) => !!req.user,
    delete: ({ req }) => !!req.user,
  },
  hooks: {
    beforeValidate: [
      async ({ data, originalDoc, req }) => {
        const next = { ...originalDoc, ...data }
        if (
          next.indexable &&
          (!next.approved ||
            !next.verifiedAt ||
            !next.primaryKeyword ||
            !next.description ||
            !next.introduction ||
            !next.sections?.length)
        ) {
          throw new Error(
            'Indexing requires human approval, a verification date, a primary keyword, a description, an introduction, and useful content sections.',
          )
        }
        if (next.indexable && next.slug !== 'home' && !next.parent)
          throw new Error('Indexable content must belong to a parent hub.')
        for (const [field, category] of [
          ['parent', null],
          ['material', 'material'],
          ['location', 'location'],
        ] as const) {
          const reference = next[field]
          if (!reference) continue
          const id = typeof reference === 'object' ? reference.id : reference
          if (field === 'parent' && id === originalDoc?.id)
            throw new Error('A page cannot be its own parent.')
          const target = await req.payload.findByID({
            collection: 'content',
            id,
            depth: 0,
            overrideAccess: false,
            user: req.user,
            req,
          })
          if (category && target.category !== category)
            throw new Error(`The ${field} relationship must reference a ${category} page.`)
        }
        return data
      },
    ],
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
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'title' },
    {
      name: 'category',
      type: 'select',
      required: true,
      options: ['page', 'service', 'material', 'industrial', 'location', 'article', 'guide', 'faq'],
    },
    { name: 'eyebrow', type: 'text' },
    { name: 'description', type: 'textarea', required: true },
    { name: 'introduction', type: 'textarea', required: true },
    { name: 'hero', type: 'upload', relationTo: 'media' },
    { name: 'galleryImages', type: 'upload', relationTo: 'media', hasMany: true },
    {
      name: 'icon',
      type: 'select',
      options: [
        'metal',
        'copper',
        'aluminium',
        'electronics',
        'battery',
        'paper',
        'factory',
        'truck',
        'home',
        'leaf',
      ],
    },
    { name: 'parent', type: 'relationship', relationTo: 'content', maxDepth: 1 },
    { name: 'related', type: 'relationship', relationTo: 'content', hasMany: true, maxDepth: 1 },
    {
      name: 'sections',
      type: 'array',
      fields: [
        { name: 'heading', type: 'text', required: true },
        { name: 'body', type: 'textarea', required: true },
      ],
    },
    {
      name: 'questions',
      type: 'array',
      fields: [
        { name: 'question', type: 'text', required: true },
        { name: 'answer', type: 'textarea', required: true },
      ],
    },
    { name: 'primaryKeyword', type: 'text', index: true },
    { name: 'secondaryKeywords', type: 'textarea' },
    {
      name: 'intent',
      type: 'select',
      options: ['transactional', 'informational', 'local', 'navigational'],
    },
    {
      name: 'material',
      type: 'relationship',
      relationTo: 'content',
      filterOptions: { category: { equals: 'material' } },
    },
    {
      name: 'location',
      type: 'relationship',
      relationTo: 'content',
      filterOptions: { category: { equals: 'location' } },
    },
    {
      name: 'sources',
      type: 'array',
      fields: [
        { name: 'url', type: 'text' },
        { name: 'accessedAt', type: 'date' },
      ],
    },
    {
      name: 'brief',
      type: 'group',
      fields: [
        { name: 'audience', type: 'text' },
        { name: 'mainQuestion', type: 'text' },
        { name: 'originalContribution', type: 'textarea' },
        { name: 'localRelevance', type: 'textarea' },
        { name: 'linkingPlan', type: 'textarea' },
        { name: 'conversionPath', type: 'text', defaultValue: '/contact' },
      ],
    },
    { name: 'approved', type: 'checkbox', defaultValue: false },
    { name: 'indexable', type: 'checkbox', defaultValue: false },
    { name: 'verifiedAt', type: 'date' },
    {
      name: 'qualityScore',
      type: 'number',
      virtual: true,
      admin: {
        readOnly: true,
        description:
          'Completeness score, not a substitute for human factual and originality review.',
      },
      hooks: {
        afterRead: [
          ({ siblingData }) => {
            return (
              [
                !!siblingData.description,
                !!siblingData.primaryKeyword,
                !!siblingData.sections?.length,
                !!siblingData.verifiedAt,
                !!siblingData.approved,
              ].filter(Boolean).length * 20
            )
          },
        ],
      },
    },
  ],
}
