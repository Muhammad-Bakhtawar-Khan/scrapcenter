import { writeFile, mkdir, readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { createHash } from 'node:crypto'
import { htmlToDOM } from 'html-react-parser'

const origin = (
  process.env.AUDIT_ORIGIN ||
  process.env.FIGMA_PUBLIC_URL ||
  `http://localhost:${process.env.PORT || 3000}`
).replace(/\/$/, '')
const output = process.env.AUDIT_OUTPUT || 'public/downloads'
const buildDirIndex = process.argv.indexOf('--build-dir')
const buildDir = buildDirIndex >= 0 ? process.argv[buildDirIndex + 1] : null
const artifacts = new Map()
if (buildDir) {
  const files = await readdir(buildDir, { recursive: true })
  for (const file of files) {
    if (!/\.(html|body)$/.test(file)) continue
    let route =
      '/' +
      file
        .split(path.sep)
        .filter((s) => !/^\(.*\)$/.test(s))
        .join('/')
        .replace(/\.(html|body)$/, '')
    if (route === '/index') route = '/'
    artifacts.set(route, path.join(buildDir, file))
  }
}
async function fetchPage(url, options) {
  if (!buildDir || new URL(url).origin !== origin) return fetch(url, options)
  const route = new URL(url).pathname
  const file = artifacts.get(route)
  if (!file) return new Response('Not found', { status: 404 })
  return new Response(await readFile(file, 'utf8'), { status: 200 })
}
const registryResponse = await fetchPage(`${origin}/published-registry.json`)
if (!registryResponse.ok) throw new Error(`Registry returned ${registryResponse.status}`)
const registry = await registryResponse.json()
const all = new Map(registry.map((p) => [p.url, p]))
const crawl = new Map()
const failures = []
const warnings = []
const externalLinks = new Set()
const normalise = (p) => (p === '/' ? '/' : p.replace(/\/$/, ''))
function elements(nodes, predicate, output = []) {
  for (const node of nodes) {
    if (node.type === 'tag' && predicate(node)) output.push(node)
    if (node.children) elements(node.children, predicate, output)
  }
  return output
}
const text = (node) =>
  node.type === 'text' ? node.data : (node.children || []).map(text).join(' ')
async function request(path) {
  const chain = []
  let url = new URL(path, origin).href
  for (let i = 0; i < 6; i++) {
    const response = await fetchPage(url, {
      redirect: 'manual',
      signal: AbortSignal.timeout(25000),
    })
    if (response.status >= 300 && response.status < 400) {
      chain.push({ url, status: response.status })
      url = new URL(response.headers.get('location'), url).href
      continue
    }
    return { response, chain }
  }
  throw new Error(`Redirect chain exceeds five hops: ${path}`)
}
for (const page of registry) {
  const started = performance.now()
  try {
    const { response, chain } = await request(page.url)
    const html = await response.text()
    const dom = htmlToDOM(html)
    const tags = (predicate) => elements(dom, predicate)
    const meta = (name) =>
      tags((n) => n.name === 'meta' && n.attribs.name === name)[0]?.attribs.content || ''
    const title = text(tags((n) => n.name === 'title')[0] || {})
    const h1 = tags((n) => n.name === 'h1').map(text)
    const canonical = tags((n) => n.name === 'link' && n.attribs.rel === 'canonical')[0]?.attribs
      .href
    const links = tags((n) => n.name === 'a').flatMap((n) => {
      if (!n.attribs.href || /^(tel:|mailto:|javascript:|#)/.test(n.attribs.href)) return []
      const url = new URL(n.attribs.href, origin)
      if (url.origin !== origin && !all.has(normalise(url.pathname))) {
        externalLinks.add(url.href)
        return []
      }
      return [normalise(url.pathname)]
    })
    const main = tags((n) => n.name === 'main')[0]
    const mainText = main ? text(main).replace(/\s+/g, ' ').trim() : ''
    const jsonLD = elements(
      dom,
      (n) => n.name === 'script' && n.attribs.type === 'application/ld+json',
    )
    // htmlparser2 marks scripts with type "script", not "tag".
    const scripts = []
    const walk = (nodes) =>
      nodes.forEach((n) => {
        if (n.name === 'script' && n.attribs?.type === 'application/ld+json') scripts.push(n)
        if (n.children) walk(n.children)
      })
    walk(dom)
    let schemaValid = scripts.length > 0
    for (const node of scripts) {
      try {
        const data = JSON.parse(text(node))
        if (!data['@context']) schemaValid = false
      } catch {
        schemaValid = false
      }
    }
    const missingAlt = tags((n) => n.name === 'img' && !('alt' in n.attribs)).length
    const noindex =
      /noindex/i.test(meta('robots')) || /noindex/i.test(response.headers.get('x-robots-tag') || '')
    const issues = []
    if (response.status !== 200) issues.push(`HTTP ${response.status}`)
    if (chain.length) issues.push(`Canonical page redirects (${chain.length} hops)`)
    if (!title) issues.push('Missing title')
    if (!meta('description')) issues.push('Missing description')
    if (!canonical || normalise(new URL(canonical, origin).pathname) !== page.url)
      issues.push('Missing or incorrect canonical')
    if (h1.length !== 1) issues.push(`${h1.length} H1 elements`)
    if (page.indexable && noindex) issues.push('Indexable page is noindex')
    if (!page.indexable && !noindex) issues.push('Unapproved content lacks noindex')
    if (!schemaValid) issues.push('Missing or malformed JSON-LD (syntax check)')
    if (missingAlt) issues.push(`${missingAlt} images lack alt attributes`)
    if (!links.includes('/contact') && page.url !== '/contact') issues.push('No conversion pathway')
    if (
      page.url !== '/' &&
      !tags((n) => n.name === 'nav' && n.attribs['aria-label'] === 'Breadcrumb').length
    )
      issues.push('Missing breadcrumbs')
    const headings = tags((n) => /^h[1-6]$/.test(n.name)).map((n) => Number(n.name[1]))
    if (headings.some((level, i) => i && level > headings[i - 1] + 1))
      warnings.push({ url: page.url, issue: 'Heading hierarchy skips a level' })
    if (mainText.split(/\s+/).length < 180)
      warnings.push({ url: page.url, issue: 'Short page: human usefulness review required' })
    if (!page.indexable)
      warnings.push({ url: page.url, issue: 'Intentional launch gate: not approved for indexing' })
    for (const issue of issues) failures.push({ url: page.url, issue })
    crawl.set(page.url, {
      ...page,
      status: response.status,
      title,
      description: meta('description'),
      h1,
      canonical,
      noindex,
      schemaValid,
      missingAlt,
      words: mainText.split(/\s+/).length,
      contentHash: createHash('sha256').update(mainText).digest('hex'),
      outgoing: [...new Set(links)],
      incoming: [],
      redirects: chain,
      responseMs: Math.round(performance.now() - started),
    })
  } catch (error) {
    failures.push({ url: page.url, issue: String(error) })
  }
}
for (const page of crawl.values()) {
  for (const target of page.outgoing) {
    if (crawl.has(target)) {
      if (target !== page.url) crawl.get(target).incoming.push(page.url)
    } else if (!target.startsWith('/downloads/') && !target.startsWith('/api/')) {
      failures.push({ url: page.url, issue: `Broken or unregistered internal target: ${target}` })
    }
  }
}
const depths = new Map([['/', 0]])
const queue = ['/']
while (queue.length) {
  const path = queue.shift()
  for (const target of crawl.get(path)?.outgoing || []) {
    if (crawl.has(target) && !depths.has(target)) {
      depths.set(target, depths.get(path) + 1)
      queue.push(target)
    }
  }
}
for (const page of crawl.values()) {
  page.depth = depths.get(page.url) ?? null
  if (page.url !== '/' && !page.incoming.length)
    failures.push({ url: page.url, issue: 'Orphan page' })
  if (page.depth === null || page.depth > 3)
    warnings.push({ url: page.url, issue: `Crawl depth: ${page.depth ?? 'unreachable'}` })
}
for (const field of ['title', 'description', 'contentHash']) {
  const groups = new Map()
  for (const page of crawl.values()) {
    const value = page[field]
    if (groups.has(value))
      failures.push({ url: page.url, issue: `Duplicate ${field}: ${groups.get(value)}` })
    else groups.set(value, page.url)
  }
}
const sitemapIndex = await (await fetchPage(`${origin}/sitemap-index.xml`)).text()
const sitemapMembers = new Set()
for (const [, url] of sitemapIndex.matchAll(/<loc>(.*?)<\/loc>/g)) {
  const path = new URL(url).pathname
  const xmlResponse = await fetchPage(`${origin}${path}`)
  if (!xmlResponse.ok) {
    failures.push({ url: path, issue: `Sitemap HTTP ${xmlResponse.status}` })
    continue
  }
  if (path === '/sitemap-images.xml') continue
  for (const [, loc] of (await xmlResponse.text()).matchAll(/<loc>(.*?)<\/loc>/g)) {
    const member = normalise(new URL(loc).pathname)
    if (sitemapMembers.has(member)) failures.push({ url: member, issue: 'Duplicate sitemap entry' })
    sitemapMembers.add(member)
    if (!loc.startsWith('https://') && !origin.includes('localhost'))
      failures.push({ url: member, issue: 'Sitemap is not HTTPS' })
    if (!crawl.has(member) || crawl.get(member).noindex || !all.get(member)?.indexable)
      failures.push({ url: member, issue: 'Invalid sitemap member' })
  }
}
for (const page of registry)
  if (page.indexable && !sitemapMembers.has(page.url))
    failures.push({ url: page.url, issue: 'Indexable canonical missing from sitemap' })
const missingPage = await fetchPage(`${origin}/this-page-does-not-exist-audit-check`)
if (missingPage.status !== 404)
  failures.push({
    url: '/this-page-does-not-exist-audit-check',
    issue: `Expected genuine 404; received ${missingPage.status}`,
  })
const robots = await (await fetchPage(`${origin}/robots.txt`)).text()
for (const bot of ['Googlebot', 'Bingbot']) {
  const group = robots
    .split(/\n\n/)
    .find((s) => s.includes(`User-Agent: ${bot}\n`) || s.includes(`User-agent: ${bot}\n`))
  if (!group || !/Allow: \//i.test(group) || /Disallow: \/\s*$/im.test(group))
    failures.push({ url: '/robots.txt', issue: `${bot} access rule failed` })
}
if (process.env.AUDIT_EXTERNAL === '1') {
  for (const url of externalLinks) {
    try {
      const result = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(8000) })
      if (result.status >= 400) warnings.push({ url, issue: `External HTTP ${result.status}` })
    } catch {
      warnings.push({ url, issue: 'External link could not be checked' })
    }
  }
}
const report = {
  checkedAt: new Date().toISOString(),
  origin,
  pages: [...crawl.values()],
  failures,
  warnings,
  externalLinks: [...externalLinks],
  summary: {
    published: registry.length,
    crawled: crawl.size,
    indexable: registry.filter((p) => p.indexable).length,
    sitemapMembers: sitemapMembers.size,
    orphanPages: [...crawl.values()].filter((p) => p.url !== '/' && !p.incoming.length).length,
    failures: failures.length,
    warnings: warnings.length,
  },
  limits: [
    'JSON-LD syntax is not Google Rich Results validation.',
    'Mobile usability, Core Web Vitals, Search Console, Bing verification, and live rankings are not established by this crawl.',
    'Search intent, originality, factual accuracy, and hazardous-material guidance require human review.',
    process.env.AUDIT_EXTERNAL === '1'
      ? 'External HEAD requests attempted.'
      : 'External link checks not requested. Use AUDIT_EXTERNAL=1 to attempt.',
  ],
}
await mkdir(output, { recursive: true })
await writeFile(`${output}/seo-audit.json`, JSON.stringify(report, null, 2))
const esc = (s) =>
  String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')
const shell = (title, content) =>
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="robots" content="noindex"><title>${title}</title><style>body{font:14px/1.6 system-ui;background:#f4f5ed;color:#24452e;margin:0;padding:40px}h1{font-size:36px;letter-spacing:-1px}a{color:inherit}.stats{display:flex;gap:16px;flex-wrap:wrap}.stat,section{background:#fffef8;padding:24px;border:1px solid #d6dfcc;border-radius:10px;margin:16px 0}.stat strong{display:block;font-size:30px}table{width:100%;border-collapse:collapse;font-size:12px}td,th{text-align:left;border-bottom:1px solid #e1e6d8;padding:12px}.pass{color:#246c40}.warning{color:#9b6b22}.failure{color:#ac3732}svg{width:100%;height:auto}small{color:#78866c}</style><h1>${title}</h1><small>${esc(report.checkedAt)} · Technical snapshot, not a ranking guarantee.</small>${content}</html>`
const stats = `<div class="stats">${Object.entries(report.summary)
  .map(([label, value]) => `<div class="stat"><strong>${value}</strong>${label}</div>`)
  .join('')}</div>`
await writeFile(
  `${output}/seo-audit.html`,
  shell(
    'Farooq / SEO quality report',
    `${stats}<section><h2>Page checks</h2><table><thead><tr><th>Page</th><th>HTTP</th><th>Indexing</th><th>Incoming</th><th>Depth</th><th>Result</th></tr></thead><tbody>${report.pages.map((p) => `<tr><td>${esc(p.url)}</td><td>${p.status}</td><td>${p.noindex ? 'Awaiting approval' : 'Indexable'}</td><td>${p.incoming.length}</td><td>${p.depth}</td><td class="${failures.some((f) => f.url === p.url) ? 'failure' : p.noindex ? 'warning' : 'pass'}">${failures.some((f) => f.url === p.url) ? 'Failure' : p.noindex ? 'Warning' : 'Pass'}</td></tr>`).join('')}</tbody></table></section><section><h2>Failures & warnings</h2>${[...failures, ...warnings].map((i) => `<p><strong>${esc(i.url)}</strong> — ${esc(i.issue)}</p>`).join('') || 'No issues detected by the implemented checks.'}</section><section><h2>Verification boundaries</h2>${report.limits.map((s) => `<p>${esc(s)}</p>`).join('')}</section>`,
  ),
)
const categories = [...new Set(report.pages.map((p) => p.category))]
const positions = new Map()
const columnWidth = 210
let maxRows = 0
categories.forEach((c, column) => {
  const group = report.pages.filter((p) => p.category === c)
  maxRows = Math.max(maxRows, group.length)
  group.forEach((p, row) => positions.set(p.url, [column * columnWidth + 20, row * 72 + 65]))
})
const lines = report.pages
  .flatMap((p) =>
    p.outgoing
      .filter((t) => positions.has(t))
      .map((t) => {
        const [x, y] = positions.get(p.url)
        const [tx, ty] = positions.get(t)
        return `<path d="M${x + 80},${y + 18} L${tx + 80},${ty + 18}" stroke="#94aa83" stroke-opacity=".15" fill="none" marker-end="url(#arrow)"/>`
      }),
  )
  .join('')
const nodes = report.pages
  .map((p) => {
    const [x, y] = positions.get(p.url)
    return `<g><rect x="${x}" y="${y}" width="175" height="38" rx="5" fill="#edf2e5" stroke="#b5c6a8"/><text x="${x + 8}" y="${y + 24}" font-size="9" fill="#24452e">${esc(p.url.length > 30 ? p.url.slice(0, 28) + '…' : p.url)}</text><title>${esc(p.title)} · ${p.incoming.length} incoming links</title></g>`
  })
  .join('')
await writeFile(
  `${output}/internal-link-graph.html`,
  shell(
    'Farooq / Internal link graph',
    `${stats}<section><p>Directed graph grouped by topic. Hover a node for its full title. The JSON audit contains exact incoming and outgoing URLs.</p><svg viewBox="0 0 ${categories.length * columnWidth + 20} ${maxRows * 72 + 90}" role="img" aria-label="Internal linking graph grouped by content category"><defs><marker id="arrow" markerWidth="5" markerHeight="5" refX="5" refY="2.5" orient="auto"><path d="M0,0 L5,2.5 L0,5" fill="#91a982"/></marker></defs>${categories.map((c, i) => `<text x="${i * columnWidth + 20}" y="30" font-size="15" fill="#24452e">${esc(c)}</text>`).join('')}${lines}${nodes}</svg></section>`,
  ),
)
console.log(JSON.stringify(report.summary, null, 2))
if (failures.length) {
  console.error(JSON.stringify(failures, null, 2))
  process.exitCode = 1
}
