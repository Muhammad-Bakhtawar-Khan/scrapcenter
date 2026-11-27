import { cp, mkdir, readFile, readdir, writeFile } from 'node:fs/promises'
import { basename, dirname, extname, join } from 'node:path'
import render from 'dom-serializer'
import { htmlToDOM } from 'html-react-parser'

const build = process.env.STATIC_BUILD_DIR || '.next'
const output = 'dist/scrapcenter-static'
const site = new URL(process.env.STATIC_SITE_URL || 'http://localhost:3000')
const media = new URL(process.env.STATIC_MEDIA_ORIGIN || 'http://localhost:3000')
if (
  !/^https?:$/.test(site.protocol) ||
  site.username ||
  site.password ||
  site.search ||
  site.hash ||
  !/^\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]*\/?$/.test(site.pathname) ||
  !/^https?:$/.test(media.protocol) ||
  media.username ||
  media.password
) {
  throw new Error('Configure a valid STATIC_SITE_URL and STATIC_MEDIA_ORIGIN.')
}
const basePath = site.pathname.replace(/\/$/, '')
const local = (path) => `${basePath}${path}`
const registry = new Map()
const app = join(build, 'server/app')
for (const entry of await readdir(app, { recursive: true })) {
  if (!/\.(html|body)$/.test(entry)) continue
  let route = `/${entry
    .split('/')
    .filter((part) => !/^\(.*\)$/.test(part))
    .join('/')}`.replace(/\.(html|body)$/, '')
  if (route === '/index') route = '/'
  registry.set(route, join(app, entry))
}
const published = JSON.parse(await readFile(registry.get('/published-registry.json'), 'utf8'))
const pages = new Set(published.map(({ url }) => url))
if (
  pages.size !== published.length ||
  !pages.has('/') ||
  !pages.has('/developer') ||
  [...pages].some((route) => !/^\/(?:[a-z0-9-]+(?:\/[a-z0-9-]+)*)?$/.test(route))
) {
  throw new Error('Build registry is missing public routes or contains an invalid path.')
}
const index = process.env.STATIC_INDEX === 'true'
if (index && (site.protocol !== 'https:' || !published.some((entry) => entry.indexable))) {
  throw new Error(
    'Indexing a snapshot requires an HTTPS STATIC_SITE_URL and an indexing-enabled source build.',
  )
}
const saved = new Map()
const all = (nodes) => nodes.flatMap((node) => [node, ...all(node.children ?? [])])
const esc = (v) => v.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const pagePath = (route) => local(route === '/' ? route : `${route}/`)
const pageURL = (route) => `${site.origin}${pagePath(route)}`

function assetPath(path) {
  if (!path.startsWith('/api/media/file/')) return null
  const filename = decodeURIComponent(path.slice('/api/media/file/'.length))
  if (
    basename(filename) !== filename ||
    !/^[a-zA-Z0-9_.-]+\.(png|jpe?g|webp|gif|avif)$/i.test(filename)
  ) {
    throw new Error(`Unsupported public media path ${path}`)
  }
  const dest = `/assets/payload/${filename}`
  saved.set(path, dest)
  return local(dest)
}

function transformURL(input, sourceOrigin) {
  if (!input || input.startsWith('//') || !/^(\/|https?:\/\/)/i.test(input)) return input
  const absolute = !input.startsWith('/')
  const url = new URL(input, sourceOrigin)
  if (absolute && url.origin !== sourceOrigin) return input
  const path =
    assetPath(url.pathname) ??
    (pages.has(url.pathname) ? pagePath(url.pathname) : local(url.pathname))
  return `${absolute ? site.origin : ''}${path}${path.includes('/assets/payload/') ? '' : url.search}${url.hash}`
}

function rewriteJSON(data, sourceOrigin) {
  if (
    typeof data === 'string' &&
    (data.startsWith(`${sourceOrigin}/`) || data.startsWith('/api/media/file/'))
  ) {
    return transformURL(data, sourceOrigin)
  }
  if (Array.isArray(data)) return data.map((value) => rewriteJSON(value, sourceOrigin))
  if (data && typeof data === 'object') {
    return Object.fromEntries(
      Object.entries(data).map(([key, value]) => [
        key,
        key === '@context' ? value : rewriteJSON(value, sourceOrigin),
      ]),
    )
  }
  return data
}

function mutate(nodes, sourceOrigin, route, isIndexable) {
  const flat = all(nodes)
  const whatsapp = flat.find((node) => /^https:\/\/wa\.me\/[0-9]+\?/.test(node.attribs?.href || ''))
    ?.attribs.href
  const mainNav = flat.find((node) => node.attribs?.['aria-label'] === 'Main navigation')
  const navLinks = (mainNav?.children ?? []).filter((node) => node.name === 'a')
  const quote = whatsapp
    ? `<a href="${esc(whatsapp)}" class="font-semibold text-[#c2f25b]">Request a quote on WhatsApp</a>`
    : `<a href="/contact/" class="font-semibold text-[#c2f25b]">Find the business contact details</a>`
  const nav = `<details class="snapshot-menu"><summary>Menu</summary><nav aria-label="Mobile site navigation">${render(navLinks)}</nav></details>`
  const outputNodes = (items) =>
    items.flatMap((node) => {
      const a = node.attribs || {}
      if (node.name === 'script') {
        if (a.type !== 'application/ld+json') return []
        const data = JSON.parse((node.children ?? []).map((part) => part.data ?? '').join(''))
        node.children[0].data = JSON.stringify(rewriteJSON(data, sourceOrigin)).replaceAll(
          '<',
          '\\u003c',
        )
        return [node]
      }
      if (node.name === 'link' && (a.as === 'script' || a.rel === 'modulepreload')) return []
      if (node.name === 'form') {
        if (a.id !== 'quote')
          throw new Error(`Unexpected form on ${route}; add a static alternative.`)
        return outputNodes(
          htmlToDOM(
            `<section id="quote" class="${esc(a.class || '')}"><h3 class="text-xl font-semibold">Request a scrap quote</h3><p class="my-4 text-sm">This copy cannot upload photographs or submit online enquiries. Use the official WhatsApp link to send your details directly.</p>${quote}</section>`,
          ),
        )
      }
      if (node.name === 'nav' && a['aria-label'] === 'Knowledge base pagination') return []
      if (node.name === 'button') {
        if (a['aria-controls'] === 'mobile-navigation') return outputNodes(htmlToDOM(nav))
        const image = node.children?.find((child) => child.name === 'img')
        if (!image) return []
        node.name = 'a'
        node.attribs = {
          href: image.attribs.src,
          class: a.class || '',
          'aria-label': a['aria-label'],
        }
      }
      if (
        ['input', 'select'].includes(node.name) ||
        (node.name === 'label' &&
          (a.for === 'rates-search' ||
            all(node.children ?? []).some((child) => ['input', 'select'].includes(child.name))))
      ) {
        return []
      }
      if (a.name === 'robots') a.content = isIndexable ? 'index, follow' : 'noindex, follow'
      if (a.rel === 'canonical' || a.property === 'og:url') {
        if (a.rel === 'canonical') a.href = pageURL(route)
        else a.content = pageURL(route)
      } else {
        for (const name of ['href', 'src']) {
          if (node.attribs?.[name])
            node.attribs[name] = transformURL(node.attribs[name], sourceOrigin)
        }
        if (['og:image', 'twitter:image'].includes(a.property || a.name) && a.content) {
          a.content = transformURL(a.content, sourceOrigin)
        }
      }
      for (const name of ['srcset', 'imagesrcset']) {
        if (a[name])
          a[name] = a[name]
            .split(',')
            .map((part) => {
              const [url, ...descriptor] = part.trim().split(/\s+/)
              return [transformURL(url, sourceOrigin), ...descriptor].join(' ')
            })
            .join(', ')
      }
      if (node.children) node.children = outputNodes(node.children)
      if (node.name === 'head')
        node.children.push(...htmlToDOM(`<link rel="stylesheet" href="${local('/snapshot.css')}">`))
      if (node.name === 'main' && route === '/knowledge-base') {
        node.children.unshift(
          ...htmlToDOM(
            '<p class="snapshot-note">Selected questions are available below. Live search and pagination require the full website.</p>',
          ),
        )
      }
      return [node]
    })
  return outputNodes(nodes)
}

await mkdir(output, { recursive: true })
if ((await readdir(output)).length)
  throw new Error(`Move or clear ${output} before regenerating it.`)
await cp('public', output, {
  recursive: true,
  filter: (path) => !basename(path).startsWith('.') && basename(path) !== 'scrapcenter-static.zip',
})
for (const entry of await readdir(join(build, 'static'), { recursive: true })) {
  const ext = extname(entry)
  if (!['.css', '.woff2', '.woff', '.ttf', '.otf', '.svg'].includes(ext)) continue
  const source = join(build, 'static', entry)
  const dest = join(output, '_next/static', entry)
  await mkdir(dirname(dest), { recursive: true })
  if (ext === '.css' && basePath) {
    await writeFile(
      dest,
      (await readFile(source, 'utf8')).replaceAll('/_next/static/', local('/_next/static/')),
    )
  } else await cp(source, dest)
}

for (const page of published) {
  const nodes = htmlToDOM(await readFile(registry.get(page.url), 'utf8'))
  const canonical = all(nodes).find((node) => node.attribs?.rel === 'canonical')?.attribs.href
  const sourceOrigin = new URL(canonical).origin
  const dest = join(output, page.url.slice(1), 'index.html')
  await mkdir(dirname(dest), { recursive: true })
  await writeFile(dest, render(mutate(nodes, sourceOrigin, page.url, index && page.indexable)))
}
const notFound = registry.get('/_not-found')
if (notFound) {
  const origin = new URL(
    all(htmlToDOM(await readFile(registry.get('/'), 'utf8'))).find(
      (node) => node.attribs?.rel === 'canonical',
    ).attribs.href,
  ).origin
  await writeFile(
    join(output, '404.html'),
    render(mutate(htmlToDOM(await readFile(notFound, 'utf8')), origin, '/404', false)),
  )
}
for (const [path, dest] of saved) {
  const response = await fetch(new URL(path, media.origin), { signal: AbortSignal.timeout(20000) })
  if (!response.ok || !/^image\//.test(response.headers.get('content-type') || '')) {
    throw new Error(`Cannot include public media ${path}: HTTP ${response.status}`)
  }
  const target = join(output, dest.slice(1))
  await mkdir(dirname(target), { recursive: true })
  await writeFile(target, Buffer.from(await response.arrayBuffer()))
}
await writeFile(
  join(output, 'snapshot.css'),
  `
.snapshot-menu{position:relative;font-size:.85rem}.snapshot-menu summary{cursor:pointer;padding:.6rem}
.snapshot-menu nav{position:absolute;right:0;top:100%;width:min(15rem,75vw);padding:.6rem;background:#131f0e;border:1px solid #394d2c;z-index:50}
.snapshot-menu nav a{display:block;padding:.6rem}.snapshot-note{max-width:85rem;margin:1rem auto;padding:0 1.25rem;font-size:.85rem;color:#a9bd9c}
`,
)
const entries = published.filter((page) => index && page.indexable)
await writeFile(
  join(output, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${entries
    .map(
      (page) =>
        `<url><loc>${esc(pageURL(page.url))}</loc>${page.lastmod ? `<lastmod>${esc(page.lastmod)}</lastmod>` : ''}</url>`,
    )
    .join('')}</urlset>\n`,
)
await writeFile(
  join(output, 'robots.txt'),
  `User-agent: *\nAllow: /\n${index ? `Sitemap: ${site.origin}${local('/sitemap.xml')}\n` : ''}`,
)
await writeFile(join(output, '.nojekyll'), '')
console.log(
  `${published.length} HTML routes, ${saved.size} bundled public media files, ${entries.length} indexable sitemap URLs in ${output}`,
)
