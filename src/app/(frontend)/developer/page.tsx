import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { siteURL } from '@/lib/hosting'
import {
  developerDescription,
  developerPath,
  developerPortfolio,
  developerPortrait,
  developerPortraitAlt,
  developerTitle,
  isPublicIndexable,
} from '@/lib/public-pages'

const title = `${developerTitle} | Muhammad Bakhtawar Khan`
const portfolioContact = new URL('contact', developerPortfolio).href
const studioSource = new URL('assets/images/optimized/archive-6-933.webp', developerPortfolio).href
const portraitSource = new URL(
  'assets/images/optimized/bakhtawar-seated-navy-portrait-960.webp',
  developerPortfolio,
).href

export const metadata: Metadata = {
  title,
  description: developerDescription,
  alternates: { canonical: developerPath },
  robots: { index: isPublicIndexable(developerPath.slice(1)), follow: true },
  openGraph: {
    type: 'profile',
    url: developerPath,
    title,
    description: developerDescription,
    images: [{ url: developerPortrait, width: 960, height: 960, alt: developerPortraitAlt }],
  },
  twitter: {
    card: 'summary_large_image',
    title,
    description: developerDescription,
    images: [{ url: developerPortrait, alt: developerPortraitAlt }],
  },
}

const jumpLinks = [
  ['About the developer', '#about-developer'],
  ['The Scrap Center project', '#website-design'],
  ['MBK Global', '#mbk-global'],
  ['Portfolio & contact', '#developer-portfolio'],
]

const services = [
  'Website Design & Development',
  'Web Applications',
  'SEO & Digital Growth',
  'Graphic Design',
  'AI-Powered Solutions',
  'Digital Branding',
  'Website Management',
]

const stack = [
  ['Next.js & React', 'Page routing, responsive interfaces and server-rendered content.'],
  ['TypeScript', 'Typed components, content models and application boundaries.'],
  [
    'Tailwind CSS',
    'The responsive green, white and black visual system used throughout Scrap Center.',
  ],
  ['Payload CMS', 'Editable service pages, media, rate entries and private enquiry management.'],
]

export default function DeveloperPage() {
  const url = `${siteURL()}${developerPath}`
  const person = `${url}#person`
  const organization = `${url}#mbk-global`
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfilePage',
        '@id': `${url}#page`,
        url,
        name: developerTitle,
        description: developerDescription,
        mainEntity: { '@id': person },
        isPartOf: { '@id': `${siteURL()}/#website` },
      },
      {
        '@type': 'Person',
        '@id': person,
        name: 'Muhammad Bakhtawar Khan',
        alternateName: 'Mr. Bakhtawar',
        jobTitle: 'Web & App Developer',
        image: `${siteURL()}${developerPortrait}`,
        url: developerPortfolio,
        sameAs: [developerPortfolio],
        worksFor: { '@id': organization },
      },
      {
        '@type': 'Organization',
        '@id': organization,
        name: 'MBK Global',
        url: developerPortfolio,
        founder: { '@id': person },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: siteURL() },
          { '@type': 'ListItem', position: 2, name: 'Developer', item: url },
        ],
      },
    ],
  }

  return (
    <main id="main-content">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <section className="border-b border-[#34432b] bg-[#111a11]">
        <div className="mx-auto max-w-[1360px] px-5 pt-6 pb-14 sm:px-10 sm:pb-20">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#9caf90]">
            <Link className="hover:text-[#c2f25b]" href="/">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Developer</span>
          </nav>
          <div className="mt-10 grid gap-9 md:items-center lg:mt-14 lg:grid-cols-[1.2fr_.8fr] lg:gap-16">
            <div>
              <p className="text-[11px] font-semibold tracking-[.3em] text-[#c2f25b] uppercase">
                MBK Global · Website credit
              </p>
              <h1 className="mt-5 max-w-3xl text-[clamp(2.65rem,6vw,5.6rem)] leading-[.99] font-semibold tracking-[-.065em]">
                Website Designed &amp; Developed by{' '}
                <span className="text-[#c2f25b]">MBK Global</span>
              </h1>
              <p className="mt-6 text-base font-semibold text-[#dce9d2] sm:text-lg">
                Muhammad Bakhtawar Khan
              </p>
              <p className="mt-2 text-sm leading-7 text-[#a5b89a]">
                Mr. Bakhtawar | Web &amp; App Developer | Founder of MBK Global
              </p>
              <p className="mt-5 max-w-xl text-sm leading-7 text-[#acbda3]">
                A developer credit for the Scrap Center website, and an introduction to the person
                behind its design, content structure and customer-facing tools.
              </p>
              <a
                className="mt-7 inline-flex min-h-11 items-center rounded-md bg-[#c2f25b] px-5 py-3 text-sm font-bold text-[#1b2a0f] hover:bg-[#d3ff79] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c2f25b]"
                href={developerPortfolio}
              >
                Explore Official Developer Portfolio
              </a>
            </div>
            <figure className="max-w-[500px] lg:justify-self-end">
              <Image
                src={developerPortrait}
                alt={developerPortraitAlt}
                width={960}
                height={960}
                preload
                sizes="(max-width: 560px) calc(100vw - 40px), 500px"
                className="aspect-square h-auto w-full rounded-xl border border-[#475840] object-cover"
              />
              <figcaption className="mt-3 flex flex-wrap justify-between gap-2 border-b border-[#3b4b34] pb-3 text-xs text-[#a5b89a]">
                <span>Muhammad Bakhtawar Khan</span>
                <a
                  href={portraitSource}
                  className="underline underline-offset-4 hover:text-[#c2f25b]"
                >
                  Official portfolio photograph
                </a>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
      <div className="mx-auto grid max-w-[1360px] gap-10 px-5 py-12 sm:px-10 lg:grid-cols-[210px_1fr] lg:gap-16 lg:py-16">
        <nav aria-label="On this page" className="self-start lg:sticky lg:top-8">
          <p className="text-[10px] font-semibold tracking-[.2em] text-[#c2f25b] uppercase">
            On this page
          </p>
          <ul className="mt-4 grid gap-x-5 gap-y-3 text-sm text-[#a9bd9c] sm:grid-cols-2 lg:grid-cols-1">
            {jumpLinks.map(([label, href]) => (
              <li key={href}>
                <a href={href} className="hover:text-[#c2f25b]">
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="space-y-10">
          <section id="about-developer" className="scroll-mt-8 border-t border-[#34432b] pt-7">
            <h2 className="text-3xl font-medium tracking-tight">About the Developer</h2>
            <p className="mt-4 max-w-3xl text-sm leading-8 text-[#b0c0a7]">
              Muhammad Bakhtawar Khan is a web and app developer and the founder of MBK Global. His
              professional interests include modern web technologies, AI, APIs, automation, web
              security and practical digital solutions. His official portfolio documents his work
              and interests in his own words.
            </p>
            <h3 className="mt-7 text-xl font-semibold">Meet Muhammad Bakhtawar Khan</h3>
            <p className="mt-3 max-w-3xl text-sm leading-8 text-[#b0c0a7]">
              Also known professionally as Mr. Bakhtawar, he works across interface design and
              application development. This credit identifies the website developer; business
              enquiries about buying or collecting scrap still go to Farooq &amp; Sons.
            </p>
          </section>
          <section id="website-design" className="scroll-mt-8 border-t border-[#34432b] pt-7">
            <h2 className="text-3xl font-medium tracking-tight">
              Website Design &amp; Development
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-8 text-[#b0c0a7]">
              The Scrap Center site gives Karachi sellers distinct paths to explore materials,
              understand quotation and collection, and contact the business. The design keeps the
              company’s existing identity while giving long-form guides, rate explanations and
              enquiry tools clear places to live.
            </p>
            <Link
              href="/services"
              className="mt-4 inline-block text-sm font-semibold text-[#c2f25b] underline underline-offset-4"
            >
              Browse Scrap Center services
            </Link>
            <h3 className="mt-8 text-xl font-semibold">Development Technologies</h3>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {stack.map(([name, note]) => (
                <div className="rounded-lg border border-[#34432b] bg-[#121c11] p-5" key={name}>
                  <dt className="text-sm font-semibold text-[#e7efdf]">{name}</dt>
                  <dd className="mt-2 text-sm leading-7 text-[#a9bd9c]">{note}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section
            id="mbk-global"
            className="grid scroll-mt-8 gap-7 border-t border-[#34432b] pt-7 md:grid-cols-[1fr_250px]"
          >
            <div>
              <h2 className="text-3xl font-medium tracking-tight">MBK Global</h2>
              <p className="mt-4 text-sm leading-8 text-[#b0c0a7]">
                Founded by Muhammad Bakhtawar Khan, MBK Global provides design, development and
                digital services. Its work spans the launch of new websites and the ongoing needs of
                existing ones.
              </p>
              <ul className="mt-4 divide-y divide-[#2c3c24] text-sm text-[#d8e5cf]">
                {services.map((service) => (
                  <li key={service} className="py-3">
                    {service}
                  </li>
                ))}
              </ul>
            </div>
            <figure className="w-full max-w-[310px]">
              <Image
                src="/images/developer/mbk-global-studio.webp"
                alt="Muhammad Bakhtawar Khan seated at a desk with MBK Global displays behind him"
                width={933}
                height={1400}
                sizes="(max-width: 768px) 310px, 250px"
                className="h-auto w-full rounded-lg border border-[#34432b]"
              />
              <figcaption className="mt-3 text-xs text-[#a9bd9c]">
                <a
                  href={studioSource}
                  className="underline underline-offset-4 hover:text-[#c2f25b]"
                >
                  MBK Global photograph from the official portfolio
                </a>
              </figcaption>
            </figure>
          </section>
          <section id="developer-portfolio" className="scroll-mt-8 border-t border-[#34432b] pt-7">
            <h2 className="text-3xl font-medium tracking-tight">Developer Portfolio</h2>
            <p className="mt-4 max-w-3xl text-sm leading-8 text-[#b0c0a7]">
              See the developer’s own presentation of his work, projects, photography and
              professional interests.
            </p>
            <a
              href={developerPortfolio}
              className="mt-4 inline-block text-sm font-semibold text-[#c2f25b] underline underline-offset-4"
            >
              Explore Official Developer Portfolio
            </a>
            <h3 className="mt-7 text-xl font-semibold">Contact &amp; Professional Information</h3>
            <p className="mt-3 max-w-3xl text-sm leading-8 text-[#b0c0a7]">
              For website or application development, use the{' '}
              <a href={portfolioContact} className="text-[#c2f25b] underline underline-offset-4">
                official portfolio contact page
              </a>
              . For scrap quotations and collection,{' '}
              <Link href="/contact" className="text-[#c2f25b] underline underline-offset-4">
                contact Farooq &amp; Sons Scrap Center
              </Link>
              .
            </p>
          </section>
        </div>
      </div>
    </main>
  )
}
