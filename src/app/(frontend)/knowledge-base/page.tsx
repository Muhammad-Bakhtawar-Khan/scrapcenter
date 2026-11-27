import type { Metadata } from 'next'
import Link from 'next/link'
import { KnowledgeExplorer } from '@/components/KnowledgeExplorer'
import { getPublicKnowledgeItems } from '@/lib/knowledge'
import { getContentBySlug, siteURL } from '@/lib/site-content'
import { isPublicIndexable } from '@/lib/public-pages'

const title = 'Scrap Selling Knowledge Base | Farooq & Sons Karachi'
const description =
  'Search practical answers about scrap materials, quotations, preparation, pickup, pricing factors, industrial clearances, and selling used items in Karachi.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: '/knowledge-base' },
  robots: { index: isPublicIndexable('knowledge-base'), follow: true },
  openGraph: { title, description, url: '/knowledge-base' },
  twitter: { card: 'summary', title, description },
}

export default async function KnowledgeBasePage() {
  const [items, page] = await Promise.all([
    getPublicKnowledgeItems(),
    getContentBySlug('knowledge-base'),
  ])
  const categories = Array.from(new Set(items.map((item) => item.category)))
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${siteURL()}/knowledge-base#page`,
    name: 'Scrap selling knowledge base',
    description: metadata.description,
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: items.length,
      itemListElement: items.slice(0, 24).map((item, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        name: item.question,
      })),
    },
  }

  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <section className="border-b border-[#2b3a23] bg-[#111b0f]">
        <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-10 lg:py-20">
          <nav
            aria-label="Breadcrumb"
            className="mb-8 flex items-center gap-2 text-[10px] text-[#7b9368]"
          >
            <Link href="/">Home</Link>
            <span>/</span>
            <span aria-current="page" className="text-[#bbceaa]">
              Knowledge base
            </span>
          </nav>
          <p className="text-[9px] font-semibold uppercase tracking-[2px] text-[#a7ca80]">
            Practical answers · Organized for people and answer engines
          </p>
          <h1 className="mt-4 max-w-4xl text-[45px] font-medium leading-[1.04] tracking-[-2.2px] text-[#edf3e6] sm:text-[64px]">
            The scrap selling
            <br />
            <span className="text-[#c2f25b]">knowledge base.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-[14px] leading-8 text-[#94a883]">
            {page?.introduction ||
              'Search practical answers on preparing a scrap enquiry, comparing quotations and arranging collection in Karachi.'}
          </p>
          <div className="mt-8 flex flex-wrap gap-2">
            <span className="rounded-full border border-[#405631] px-4 py-2 text-[10px] text-[#b9cbaa]">
              {items.length.toLocaleString()} questions
            </span>
            <span className="rounded-full border border-[#405631] px-4 py-2 text-[10px] text-[#b9cbaa]">
              {categories.length} categories
            </span>
            <span className="rounded-full border border-[#405631] px-4 py-2 text-[10px] text-[#b9cbaa]">
              Human review gate retained
            </span>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1360px] px-5 py-12 sm:px-10">
        {items.length ? (
          <KnowledgeExplorer
            initialItems={items.slice(0, 24)}
            categories={categories}
            initialTotal={items.length}
          />
        ) : (
          <div className="rounded-xl border border-[#34492a] bg-[#121d10] p-8">
            <h2 className="text-2xl font-medium">The knowledge library is being prepared.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-[#91a581]">
              No public answers are available yet. Use the contact page for a material-specific
              question while editors review the first knowledge set.
            </p>
          </div>
        )}
        {(page?.sections ?? []).map(({ heading, body }) => (
          <section key={heading} className="mt-10">
            <h2 className="text-[25px] font-medium tracking-[-.6px] text-[#dfead5]">{heading}</h2>
            {body.split('\n\n').map((paragraph, index) => (
              <p key={index} className="mt-4 max-w-3xl text-[13px] leading-8 text-[#8fa37e]">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </section>
    </main>
  )
}
