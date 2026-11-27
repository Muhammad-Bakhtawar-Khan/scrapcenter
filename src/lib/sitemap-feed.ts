import { getContent, getKnowledgeQuestions, hrefFor, siteURL } from './site-content'
import { developerPath, developerPortrait, developerTitle, isPublicIndexable } from './public-pages'

const feeds: Record<string, string[]> = {
  'sitemap-pages.xml': ['page'],
  'sitemap-services.xml': ['service'],
  'sitemap-materials.xml': ['material'],
  'sitemap-industrial.xml': ['industrial'],
  'sitemap-locations.xml': ['location'],
  'sitemap-articles.xml': ['article'],
  'sitemap-guides.xml': ['guide'],
  'sitemap-faqs.xml': ['faq'],
  'sitemap-images.xml': [],
}
const esc = (v: string) =>
  v
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
export async function serveFeed(feed: string) {
  const pages = await getContent()
  const developerSlug = developerPath.slice(1)
  const cmsPages = pages.filter((page) => hrefFor(page.slug) !== developerPath)
  const entries = [
    ...cmsPages.map((p) => ({
      id: p.id,
      title: p.title,
      url: hrefFor(p.slug),
      category: p.category,
      parent: typeof p.parent === 'object' ? p.parent?.slug : null,
      indexable: isPublicIndexable(p.slug, p.approved, p.indexable),
      lastmod: p.updatedAt,
    })),
    {
      id: 'developer',
      title: developerTitle,
      url: developerPath,
      category: 'page',
      parent: null,
      indexable: isPublicIndexable(developerSlug),
      lastmod: '',
    },
  ]
  if (!cmsPages.some((p) => p.slug === 'knowledge-base')) {
    const knowledge = await getKnowledgeQuestions()
    entries.push({
      id: 'knowledge-base',
      title: 'Scrap selling knowledge base',
      url: '/knowledge-base',
      category: 'faq',
      parent: null,
      indexable: isPublicIndexable('knowledge-base'),
      lastmod: knowledge.reduce(
        (latest, item) => (item.updatedAt > latest ? item.updatedAt : latest),
        '',
      ),
    })
  }
  const indexable = entries.filter((entry) => entry.indexable)
  const origin = siteURL()
  if (feed === 'published-registry.json') {
    return Response.json(entries, { headers: { 'X-Robots-Tag': 'noindex' } })
  }
  const urlset = (items: typeof indexable) =>
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${items
      .map(
        (p) =>
          `<url><loc>${esc(`${origin}${p.url}`)}</loc>${p.lastmod ? `<lastmod>${esc(p.lastmod)}</lastmod>` : ''}</url>`,
      )
      .join('')}</urlset>`
  let body: string
  if (feed === 'sitemap.xml') {
    body = urlset(indexable)
  } else if (feed === 'sitemap-index.xml') {
    body = `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${Object.keys(feeds)
      .map((name) => `<sitemap><loc>${esc(`${origin}/${name}`)}</loc></sitemap>`)
      .join('')}</sitemapindex>`
  } else if (feed === 'sitemap-images.xml') {
    const media = new Map(
      cmsPages.flatMap((p) =>
        p.hero && typeof p.hero === 'object' && p.hero.url
          ? [[hrefFor(p.slug), p.hero.url] as const]
          : [],
      ),
    )
    media.set(developerPath, developerPortrait)
    body = `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">${indexable
      .flatMap(({ url }) => {
        const image = media.get(url)
        return image
          ? [
              `<url><loc>${esc(`${origin}${url}`)}</loc><image:image><image:loc>${esc(new URL(image, origin).href)}</image:loc></image:image></url>`,
            ]
          : []
      })
      .join('')}</urlset>`
  } else if (feeds[feed]) {
    body = urlset(indexable.filter((p) => feeds[feed].includes(p.category)))
  } else return new Response('Not found', { status: 404 })
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>${body}`, {
    headers: { 'Content-Type': 'application/xml; charset=utf-8' },
  })
}
