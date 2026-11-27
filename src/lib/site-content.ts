import { unstable_cache } from 'next/cache'
import { findBySlug, getPayloadClient } from './payload'
export { siteURL } from './hosting'

const publicContentCache = {
  tags: ['public-content'],
  // CLI imports run outside Next, so preview entries need a short lifetime.
  revalidate: process.env.NODE_ENV === 'development' ? (2 as const) : (false as const),
}

export const getContent = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    const pages = []
    let page = 1
    let hasNextPage = true
    while (hasNextPage) {
      const result = await payload.find({
        collection: 'content',
        overrideAccess: false,
        draft: false,
        where: { _status: { equals: 'published' } },
        limit: 100,
        page,
        depth: 1,
        sort: 'createdAt',
      })
      pages.push(...result.docs)
      hasNextPage = result.hasNextPage
      page++
    }
    return pages
  },
  ['farooq-published-content-list-v1'],
  publicContentCache,
)

export const getContentBySlug = (slug: string) =>
  unstable_cache(() => findBySlug('content', slug), ['farooq-published-content-v1', slug], {
    ...publicContentCache,
  })()

export const getBusiness = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    const result = await payload.find({
      collection: 'business',
      overrideAccess: false,
      limit: 1,
      depth: 1,
    })
    return result.docs[0] ?? null
  },
  ['farooq-business-v1'],
  publicContentCache,
)

export const getRates = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    return (
      await payload.find({
        collection: 'scrap-rates',
        overrideAccess: false,
        limit: 100,
        depth: 1,
        sort: 'createdAt',
      })
    ).docs
  },
  ['official-scrap-rates-v4'],
  { tags: ['public-content'], revalidate: 60 },
)

export const getGallery = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    return (
      await payload.find({
        collection: 'gallery',
        overrideAccess: false,
        draft: false,
        limit: 100,
        depth: 1,
        sort: 'createdAt',
      })
    ).docs
  },
  ['farooq-gallery-v1'],
  publicContentCache,
)

export const getReviews = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    return (
      await payload.find({
        collection: 'reviews',
        overrideAccess: false,
        draft: false,
        limit: 30,
        depth: 0,
        sort: '-reviewDate',
      })
    ).docs
  },
  ['official-reviews-v4'],
  publicContentCache,
)

export const getKnowledgeQuestions = unstable_cache(
  async () => {
    const payload = await getPayloadClient()
    const questions = []
    let page = 1
    let hasNextPage = true
    while (hasNextPage) {
      const result = await payload.find({
        collection: 'knowledge-questions',
        overrideAccess: false,
        draft: false,
        where: { _status: { equals: 'published' } },
        limit: 100,
        page,
        depth: 1,
        sort: '_order',
      })
      questions.push(...result.docs)
      hasNextPage = result.hasNextPage
      page++
    }
    return questions
  },
  ['farooq-knowledge-v2'],
  publicContentCache,
)

export const hrefFor = (slug: string | null | undefined) => (slug === 'home' ? '/' : `/${slug}`)
