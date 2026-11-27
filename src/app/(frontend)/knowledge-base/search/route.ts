import { getPublicKnowledgeItems } from '@/lib/knowledge'

const pageSize = 24
const categories = new Set([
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
])

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const query = (params.get('q') || '').trim().slice(0, 100).toLowerCase()
  const requestedCategory = params.get('category') || 'all'
  const category = categories.has(requestedCategory) ? requestedCategory : 'all'
  const requestedPage = Number.parseInt(params.get('page') || '1', 10)
  const page = Number.isFinite(requestedPage) ? Math.max(1, Math.min(100, requestedPage)) : 1
  const items = await getPublicKnowledgeItems()
  const filtered = items.filter(
    (item) =>
      (category === 'all' || item.category === category) &&
      (!query ||
        `${item.question} ${item.answer} ${item.subcategory || ''} ${item.spokenVariant || ''}`
          .toLowerCase()
          .includes(query)),
  )
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pageCount)

  return Response.json(
    {
      items: filtered.slice((safePage - 1) * pageSize, safePage * pageSize),
      total: filtered.length,
      page: safePage,
      pageCount,
    },
    { headers: { 'Cache-Control': 'private, no-store' } },
  )
}
