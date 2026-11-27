import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  getContent,
  getContentBySlug,
  getBusiness,
  getRates,
  getGallery,
  getReviews,
  hrefFor,
  siteURL,
} from '@/lib/site-content'
import { contactFor } from '@/lib/contact'
import { ContentCards } from '@/components/ContentCards'
import { QuoteForm } from '@/components/QuoteForm'
import { RatesTable } from '@/components/RatesTable'
import { ImageGallery } from '@/components/ImageGallery'
import { Icon } from '@/components/Icon'
import { relatedContentFor } from '@/lib/content-links'
import { developerPath, developerTitle, isPublicIndexable } from '@/lib/public-pages'

type Props = { params: Promise<{ slug: string[] }> }
export const dynamic = 'force-static'

export async function generateStaticParams() {
  return (await getContent())
    .filter(
      (p) => p.slug !== 'home' && p.slug !== 'knowledge-base' && hrefFor(p.slug) !== developerPath,
    )
    .map((p) => ({ slug: p.slug.split('/') }))
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getContentBySlug((await params).slug.join('/'))
  if (!page || page.slug === 'home') return { title: 'Page not found', robots: { index: false } }
  const image = page.meta?.image || page.hero
  const images = typeof image === 'object' && image?.url ? [{ url: image.url, alt: image.alt }] : []
  const title = page.meta?.title || `${page.title} | Farooq Scrap Center`
  const description = page.meta?.description || page.description
  return {
    title,
    description,
    alternates: { canonical: hrefFor(page.slug) },
    robots: { index: isPublicIndexable(page.slug, page.approved, page.indexable), follow: true },
    openGraph: {
      title,
      description,
      url: hrefFor(page.slug),
      images,
    },
    twitter: {
      card: images.length ? 'summary_large_image' : 'summary',
      title,
      description,
      images,
    },
  }
}

export default async function ContentPage({ params }: Props) {
  const slug = (await params).slug.join('/')
  const page = await getContentBySlug(slug)
  if (!page || page.slug === 'home') notFound()
  const [pages, business, rates, gallery, reviews] = await Promise.all([
    getContent(),
    getBusiness(),
    slug === 'scrap-rates' ? getRates() : [],
    slug === 'images' ? getGallery() : [],
    slug === 'reviews' ? getReviews() : [],
  ])
  const contact = contactFor(business)
  const parent = page.parent && typeof page.parent === 'object' ? page.parent : null
  const children = pages.filter(
    (p) => (typeof p.parent === 'object' ? p.parent?.id : p.parent) === page.id && p.id !== page.id,
  )
  const related = relatedContentFor(page, pages)
  const hero = page.hero && typeof page.hero === 'object' ? page.hero : null
  const commercial =
    ['service', 'industrial', 'material', 'location'].includes(page.category) ||
    ['about', 'scrap-rates', 'services', 'materials', 'locations', 'karachi'].includes(slug)
  const special = ['sitemap', 'contact', 'images', 'reviews', 'scrap-rates'].includes(slug)
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${siteURL()}/${slug}#page`,
        url: `${siteURL()}/${slug}`,
        name: page.title,
        description: page.description,
        about: { '@id': `${siteURL()}/#business` },
        dateModified: page.updatedAt,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteURL() },
          ...(parent && parent.slug !== 'home'
            ? [
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: parent.title,
                  item: `${siteURL()}${hrefFor(parent.slug)}`,
                },
              ]
            : []),
          {
            '@type': 'ListItem',
            position: parent && parent.slug !== 'home' ? 3 : 2,
            name: page.title,
            item: `${siteURL()}/${slug}`,
          },
        ],
      },
      ...(['service', 'industrial', 'material'].includes(page.category)
        ? [
            {
              '@type': 'Service',
              '@id': `${siteURL()}/${slug}#service`,
              name: page.title,
              description: page.description,
              provider: { '@id': `${siteURL()}/#business` },
              areaServed: { '@type': 'City', name: 'Karachi' },
              url: `${siteURL()}/${slug}`,
            },
          ]
        : []),
      ...(['guide', 'article'].includes(page.category)
        ? [
            {
              '@type': 'Article',
              '@id': `${siteURL()}/${slug}#article`,
              headline: page.title,
              description: page.description,
              dateModified: page.updatedAt,
              author: { '@id': `${siteURL()}/#business` },
              publisher: { '@id': `${siteURL()}/#business` },
              mainEntityOfPage: { '@id': `${siteURL()}/${slug}#page` },
            },
          ]
        : []),
    ],
  }
  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <section className="overflow-hidden border-b border-[#2b3a23] bg-[#131e10]">
        <div className="mx-auto max-w-[1360px] px-5 pb-12 pt-6 sm:px-10">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-2 text-[10px] text-[#7b9368]"
          >
            <Link href="/">Home</Link>
            <span>/</span>
            {parent && parent.slug !== 'home' && (
              <>
                <Link href={hrefFor(parent.slug)}>{parent.title}</Link>
                <span>/</span>
              </>
            )}
            <span aria-current="page" className="text-[#bbceaa]">
              {page.title}
            </span>
          </nav>
          <div
            className={`mt-10 grid items-center gap-10 ${hero?.url && !special ? 'lg:grid-cols-[1.3fr_.7fr]' : ''}`}
          >
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-[2px] text-[#a7ca80]">
                {page.eyebrow || 'Farooq & Sons · Scrap Center, Karachi'}
              </p>
              <h1 className="mt-4 max-w-4xl text-[43px] font-medium leading-[1.08] tracking-[-2px] text-[#edf3e6] sm:text-[56px]">
                {page.title}
              </h1>
              <p className="mt-5 max-w-2xl whitespace-pre-line text-[13px] leading-7 text-[#94a883]">
                {page.introduction}
              </p>
              {(commercial || slug === 'contact') && (
                <div className="mt-6 flex flex-wrap gap-3">
                  <a
                    href={contact.whatsapp}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-3 rounded-md bg-[#c2f25b] px-5 py-3.5 text-[11px] font-bold text-[#1b2c0e]"
                  >
                    <Icon name="chat" className="size-4" />
                    WhatsApp for a quote
                    <Icon name="northeast" className="ml-2 size-3" />
                  </a>
                  <a
                    href={contact.phone}
                    className="inline-flex items-center gap-2 rounded-md border border-[#4c6636] px-4 py-3.5 text-[11px] text-[#c0d6aa]"
                  >
                    <Icon name="phone" className="size-3.5" />
                    {contact.display}
                  </a>
                </div>
              )}
            </div>
            {hero?.url && !special && (
              <figure className="mx-auto w-full max-w-[330px]">
                <div className="relative aspect-square overflow-hidden rounded-full border border-[#486431] bg-[#090e08]">
                  <Image
                    src={hero.url}
                    alt={hero.alt}
                    title={page.title}
                    fill
                    sizes="330px"
                    priority
                    className="object-contain"
                  />
                </div>
                <figcaption className="mt-3 text-center text-[8px] uppercase tracking-[1.3px] text-[#698458]">
                  {slug.startsWith('image-')
                    ? 'Farooq promotional artwork · not a record of a completed job'
                    : 'Farooq promotional material illustration'}
                </figcaption>
              </figure>
            )}
          </div>
        </div>
      </section>
      <div
        className={`mx-auto grid max-w-[1360px] gap-12 px-5 py-12 sm:px-10 ${slug === 'contact' ? 'lg:grid-cols-[.85fr_1.15fr]' : special ? '' : 'lg:grid-cols-[1fr_270px]'}`}
      >
        <div>
          {slug === 'scrap-rates' && (
            <div className="mb-12">
              <RatesTable rates={rates} whatsapp={contact.whatsapp} />
            </div>
          )}
          {slug === 'images' && (
            <div className="mb-12">
              <ImageGallery images={gallery} />
            </div>
          )}
          {slug === 'reviews' && (
            <section className="mb-12">
              {reviews.length ? (
                <div className="grid gap-5 md:grid-cols-2">
                  {reviews.map((review) => (
                    <figure
                      key={review.id}
                      className="rounded-xl border border-[#3a4d2d] bg-[#152110] p-7"
                    >
                      <blockquote className="text-sm leading-7 text-[#b4c7a4]">
                        “{review.body}”
                      </blockquote>
                      <figcaption className="mt-5 text-xs font-semibold text-[#d9e8cd]">
                        {review.customer}
                        {review.reviewDate && (
                          <span className="ml-3 font-normal text-[#7c9569]">
                            {new Date(review.reviewDate).toLocaleDateString('en-GB')}
                          </span>
                        )}
                      </figcaption>
                      {review.sourceURL && /^https?:\/\//.test(review.sourceURL) && (
                        <a
                          className="mt-3 inline-block text-[10px] text-[#c2f25b] underline"
                          href={review.sourceURL}
                          rel="noopener noreferrer"
                          target="_blank"
                        >
                          Original source
                        </a>
                      )}
                    </figure>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-[#3b512c] bg-[#172411] p-8">
                  <Icon name="chat" className="size-8 text-[#c2f25b]" />
                  <h2 className="mt-5 text-2xl font-medium">
                    Real dealings deserve real feedback.
                  </h2>
                  <p className="mt-4 max-w-xl text-sm leading-7 text-[#93ab80]">
                    No approved customer reviews are published yet. We do not invent names, ratings,
                    quotations or Google review claims. If you’ve dealt with the team, share your
                    experience and let us know whether we may publish it.
                  </p>
                  <a
                    href={
                      contactFor(
                        business,
                        'I would like to share feedback about my experience with Farooq & Sons Scrap Center.',
                      ).whatsapp
                    }
                    className="mt-6 inline-flex items-center gap-3 text-xs font-semibold text-[#c2f25b]"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Share your feedback
                    <Icon name="northeast" className="size-4" />
                  </a>
                </div>
              )}
            </section>
          )}
          {slug === 'sitemap' ? (
            <div className="grid gap-8 sm:grid-cols-2">
              {[
                'page',
                'service',
                'industrial',
                'material',
                'guide',
                'article',
                'location',
                'faq',
              ].map((category) => {
                const entries = pages.filter((p) => p.category === category && p.slug !== 'home')
                return (
                  entries.length > 0 && (
                    <section key={category}>
                      <h2 className="mb-4 text-xs font-semibold uppercase tracking-[2px] text-[#9cbd7c]">
                        {category === 'page' ? 'Website' : `${category} resources`}
                      </h2>
                      <ul className="space-y-3">
                        {category === 'page' && (
                          <li>
                            <Link
                              href={developerPath}
                              className="text-xs leading-6 text-[#b6c9a5] underline decoration-[#41582f] underline-offset-4 hover:text-[#c2f25b]"
                            >
                              {developerTitle}
                            </Link>
                          </li>
                        )}
                        {entries.map((p) => (
                          <li key={p.id}>
                            <Link
                              href={hrefFor(p.slug)}
                              className="text-xs leading-6 text-[#b6c9a5] underline decoration-[#41582f] underline-offset-4 hover:text-[#c2f25b]"
                            >
                              {p.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )
                )
              })}
            </div>
          ) : null}
          <div className={slug === 'sitemap' ? 'mt-10 space-y-10' : 'space-y-10'}>
            {(page.sections ?? []).map((section) => (
              <section
                key={section.id || section.heading}
                id={section.heading.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
                className="scroll-mt-8"
              >
                <h2 className="text-[25px] font-medium tracking-[-.6px] text-[#dfead5]">
                  {section.heading}
                </h2>
                {section.body.split('\n\n').map((paragraph, i) => (
                  <p
                    key={i}
                    className="mt-4 max-w-3xl whitespace-pre-line text-[13px] leading-8 text-[#8fa37e]"
                  >
                    {inlineLinks(paragraph)}
                  </p>
                ))}
              </section>
            ))}
          </div>
          {slug === 'contact' && (
            <section className="mt-9 rounded-xl border border-[#3c512e] bg-[#162210] p-6">
              <h2 className="text-xl font-medium">Come by. Say hello.</h2>
              <p className="mt-4 text-sm font-semibold text-[#dce8d0]">{business?.name}</p>
              <p className="mt-3 text-xs leading-7 text-[#9fb48d]">{business?.address}</p>
              <p className="mt-2 text-xs leading-7 text-[#9fb48d]">{business?.hours}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <a
                  href={contact.phone}
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#c2f25b]"
                >
                  <Icon name="phone" className="size-4" />
                  {contact.display}
                </a>
                <a
                  href={contact.directions}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="ml-3 inline-flex items-center gap-2 text-xs text-[#b5cda1]"
                >
                  Get directions
                  <Icon name="northeast" className="size-3.5" />
                </a>
              </div>
              {business?.ownerConfirmed && business.address && (
                <div className="mt-6 overflow-hidden rounded-lg border border-[#35482b]">
                  <iframe
                    title="Map search for Farooq & Sons Scrap Center, Garden East, Karachi"
                    src={`https://www.google.com/maps?q=${encodeURIComponent(`${business.name}, ${business.address}`)}&output=embed`}
                    width="100%"
                    height="250"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="border-0"
                  />
                  <p className="bg-[#101a0c] p-3 text-[9px] leading-5 text-[#819a6c]">
                    Map searches the supplied business address. Call to confirm the approach and
                    visit arrangements; no independent GPS pin verification is claimed.
                  </p>
                </div>
              )}
            </section>
          )}
          {commercial && (
            <section className="mt-12 rounded-xl border border-[#304326] bg-[#131f0e] p-7">
              <p className="text-[9px] font-semibold uppercase tracking-[2px] text-[#8cae69]">
                How your enquiry becomes a collection
              </p>
              <h2 className="mt-3 text-2xl font-medium tracking-tight">
                Clear details. Agreed next steps.
              </h2>
              <ol className="mt-6 grid gap-5 sm:grid-cols-2">
                {[
                  [
                    'Share clear photographs',
                    'Show the complete lot and close-ups of important labels or mixed components.',
                  ],
                  [
                    'Add your Karachi location',
                    'Include approximate quantity, floor level, access and your preferred time.',
                  ],
                  [
                    'Discuss an estimate',
                    'The team reviews material, condition, quantity and the available information.',
                  ],
                  [
                    'Confirm collection',
                    'Agree availability, loading arrangements and responsibilities before booking.',
                  ],
                  [
                    'Inspect and weigh',
                    'Confirm what is included and how actual net weight will be established.',
                  ],
                  [
                    'Complete the agreement',
                    'Agree the final rate and payment terms before handing over the material.',
                  ],
                ].map(([title, body], i) => (
                  <li className="flex gap-3" key={title}>
                    <span className="pt-0.5 font-mono text-[10px] text-[#c2f25b]">0{i + 1}</span>
                    <div>
                      <h3 className="text-xs font-semibold text-[#d5e3c9]">{title}</h3>
                      <p className="mt-2 text-[11px] leading-6 text-[#819b6e]">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="mt-6 text-[10px] leading-6 text-[#6f8a5c]">
                Photos are not a guaranteed final price. Pickup, same-day service, any free
                collection, and payment are subject to availability and agreement.
              </p>
            </section>
          )}
          {(page.questions ?? []).length > 0 && (
            <section className="mt-12">
              <p className="text-[9px] font-semibold uppercase tracking-[2px] text-[#91b46c]">
                Before you decide
              </p>
              <h2 className="mt-3 text-[28px] font-medium tracking-tight">
                Good questions. Clear answers.
              </h2>
              <div className="mt-6 divide-y divide-[#2d4023] border-y border-[#2d4023]">
                {(page.questions ?? []).map((q) => (
                  <details key={q.id || q.question} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-5 py-5 text-[12px] font-medium text-[#c6d9b5]">
                      {q.question}
                      <Icon name="plus" className="size-4 shrink-0 text-[#91b269]" />
                    </summary>
                    <p className="pb-6 pr-8 text-[12px] leading-7 text-[#8da67a]">
                      {inlineLinks(q.answer)}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          )}
          {!special && (
            <p className="mt-10 border-t border-[#2b3d20] pt-6 text-xs leading-7 text-[#819e6b]">
              Not sure where to start? Browse the{' '}
              <Link href="/materials" className="text-[#b8d79a] underline underline-offset-4">
                material directory
              </Link>
              , understand the{' '}
              <Link href="/scrap-rates" className="text-[#b8d79a] underline underline-offset-4">
                quotation and pricing factors
              </Link>
              , or{' '}
              <Link href="/contact" className="text-[#b8d79a] underline underline-offset-4">
                send your scrap enquiry
              </Link>
              . Learn more{' '}
              <Link href="/about" className="text-[#b8d79a] underline underline-offset-4">
                about Farooq & Sons
              </Link>{' '}
              before arranging a transaction.
            </p>
          )}
        </div>
        {slug === 'contact' ? (
          <div>
            <QuoteForm whatsapp={contact.whatsapp} />
            <p className="mt-4 text-[10px] leading-6 text-[#789365]">
              Prefer WhatsApp?{' '}
              <a
                href={contact.whatsapp}
                className="text-[#b4d293] underline"
                target="_blank"
                rel="noopener noreferrer"
              >
                Send your photos directly.
              </a>{' '}
              This form is not a booking confirmation.
            </p>
          </div>
        ) : (
          !special && (
            <aside className="space-y-5">
              <div className="rounded-xl border border-[#3c542b] bg-[#1a2912] p-6">
                <Icon name="camera" className="size-8 text-[#c2f25b]" />
                <h2 className="mt-5 text-xl font-medium tracking-tight">Show us your scrap.</h2>
                <p className="mt-4 text-[11px] leading-6 text-[#91ab7d]">
                  Photos, an approximate quantity and your location help us discuss an estimate.
                </p>
                <a
                  href={contact.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5 flex items-center justify-between rounded bg-[#c2f25b] px-4 py-3 text-[11px] font-bold text-[#20350d]"
                >
                  WhatsApp the team
                  <Icon name="northeast" className="size-4" />
                </a>
                <a
                  href={contact.phone}
                  className="mt-4 flex items-center justify-center gap-2 text-xs text-[#b7d39e]"
                >
                  <Icon name="phone" className="size-3.5" />
                  {contact.display}
                </a>
              </div>
              <div className="rounded-xl border border-[#2e4322] p-6">
                <h2 className="text-sm font-semibold text-[#cbdfb8]">On this page</h2>
                <ul className="mt-4 space-y-3 text-[10px] leading-5 text-[#8da977]">
                  {(page.sections ?? []).map((s) => (
                    <li key={s.id || s.heading}>
                      <a
                        href={`#${s.heading.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`}
                        className="hover:text-[#c2f25b]"
                      >
                        {s.heading}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <Link
                href="/contact#quote"
                className="flex items-center justify-between rounded-lg border border-[#486632] p-4 text-xs text-[#bad99a]"
              >
                Request fast pickup
                <Icon name="truck" className="size-4" />
              </Link>
            </aside>
          )
        )}
      </div>
      {children.length > 0 && (
        <section className="border-t border-[#2a3b20] bg-[#111b0e]">
          <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-10">
            <p className="text-[9px] font-semibold uppercase tracking-[2px] text-[#90b269]">
              Part of this topic
            </p>
            <h2 className="mb-8 mt-3 text-3xl font-medium tracking-tight text-[#deebd2]">
              Explore the details.
            </h2>
            <ContentCards pages={children} />
          </div>
        </section>
      )}
      {related.length > 0 && (
        <section className="mx-auto max-w-[1360px] px-5 py-14 sm:px-10">
          <h2 className="mb-7 text-2xl font-medium tracking-tight">Useful next reads.</h2>
          <ContentCards pages={related} />
        </section>
      )}
      {commercial && (
        <section className="mx-5 mb-14 rounded-xl border border-[#4b682f] bg-[#1c2b13] sm:mx-10">
          <div className="mx-auto flex max-w-[1200px] flex-col justify-between gap-6 p-8 md:flex-row md:items-center">
            <div>
              <h2 className="text-[30px] font-medium tracking-[-1px] text-[#e7f0dd]">
                Got scrap? Let’s discuss your quotation.
              </h2>
              <p className="mt-3 max-w-xl text-xs leading-6 text-[#91ac7b]">
                Share photographs, estimated quantity and your Karachi location with{' '}
                {business?.name}. Final terms follow inspection and agreement.
              </p>
            </div>
            <div className="flex shrink-0 flex-col gap-3">
              <a
                href={contact.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-3 rounded bg-[#c2f25b] px-5 py-3.5 text-xs font-bold text-[#20340e]"
              >
                <Icon name="chat" className="size-4" />
                WhatsApp for scrap rates
              </a>
              <Link href="/contact#quote" className="text-center text-[10px] text-[#b4d399]">
                Or request a pickup enquiry
                <Icon name="arrow" className="ml-2 inline size-3" />
              </Link>
            </div>
          </div>
        </section>
      )}
    </main>
  )
}

function inlineLinks(body: string) {
  const expression = /\[([^\]]+)\]\((\/[a-z0-9\-\/#]+)\)/gi
  const result: React.ReactNode[] = []
  let previous = 0
  for (const match of body.matchAll(expression)) {
    result.push(body.slice(previous, match.index))
    result.push(
      <Link
        href={match[2]}
        className="text-[#b5d594] underline decoration-[#4b6834] underline-offset-4"
        key={`${match.index}-${match[2]}`}
      >
        {match[1]}
      </Link>,
    )
    previous = match.index! + match[0].length
  }
  result.push(body.slice(previous))
  return result
}
