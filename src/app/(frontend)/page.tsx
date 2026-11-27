import Image from 'next/image'
import Link from 'next/link'
import { Icon } from '@/components/Icon'
import { ContentCards } from '@/components/ContentCards'
import { QuoteForm } from '@/components/QuoteForm'
import { getContent, getContentBySlug, getBusiness, getRates, getGallery } from '@/lib/site-content'
import { contactFor } from '@/lib/contact'
import { isPublicIndexable } from '@/lib/public-pages'

export async function generateMetadata() {
  const home = await getContentBySlug('home')
  const media = home?.meta?.image || home?.hero
  const images = typeof media === 'object' && media?.url ? [{ url: media.url, alt: media.alt }] : []
  const title =
    home?.meta?.title || 'Farooq & Sons Scrap Center | Scrap Buying & Collection, Karachi'
  const description =
    home?.meta?.description ||
    'Sell appliances, metals, office equipment and industrial scrap in Karachi. Call or WhatsApp Farooq & Sons on 0306-2664430.'
  return {
    title,
    description,
    alternates: { canonical: '/' },
    robots: {
      index: !!home && isPublicIndexable('home', home.approved, home.indexable),
      follow: true,
    },
    openGraph: { title, description, url: '/', images },
    twitter: {
      card: images.length ? ('summary_large_image' as const) : ('summary' as const),
      title,
      description,
      images,
    },
  }
}

export default async function HomePage() {
  const [pages, business, rates, gallery] = await Promise.all([
    getContent(),
    getBusiness(),
    getRates(),
    getGallery(),
  ])
  const contact = contactFor(business)
  const home = pages.find((p) => p.slug === 'home')
  const hero = home?.hero && typeof home.hero === 'object' ? home.hero : null
  const copy = (heading: string, fallback: string) =>
    home?.sections?.find((section) => section.heading === heading)?.body || fallback
  const serviceSlugs = [
    'household-scrap',
    'commercial-scrap',
    'industrial-scrap',
    'restaurant-equipment-scrap',
    'institutional-scrap',
    'bungalow-clearance',
  ]
  const services = serviceSlugs.flatMap((slug) =>
    pages.find((p) => p.slug === slug) ? [pages.find((p) => p.slug === slug)!] : [],
  )
  const materialSlugs = [
    'iron-scrap',
    'copper-scrap',
    'aluminium-scrap',
    'electronic-scrap',
    'batteries',
    'home-appliance-scrap',
  ]
  const materials = materialSlugs.flatMap((slug) =>
    pages.find((p) => p.slug === slug) ? [pages.find((p) => p.slug === slug)!] : [],
  )
  return (
    <main id="main-content">
      <section className="relative overflow-hidden border-b border-[#263322] bg-[#0d140e]">
        <div className="mx-auto grid max-w-[1360px] items-center gap-5 px-5 pb-12 pt-12 sm:px-10 lg:min-h-[585px] lg:grid-cols-[1.1fr_1fr] lg:pb-14 lg:pt-14">
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#3c512d] bg-[#1b2914] px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[1.7px] text-[#b6cf9a]">
              <span className="size-1.5 rounded-full bg-[#c2f25b]" />
              Farooq & Sons · Karachi, Pakistan
            </span>
            <h1 className="mt-6 text-[clamp(44px,12vw,62px)] font-semibold leading-[.99] tracking-[-3px] text-[#f1f4ec] sm:text-[82px] sm:tracking-[-4.5px] xl:text-[88px]">
              Your scrap.
              <br />
              <span className="text-[#c2f25b]">Our business.</span>
            </h1>
            <p className="mt-6 text-lg font-medium tracking-[-.3px] text-[#e2e9d9]">
              {business?.tagline || 'Apka Scrap. Hamare Kaam.'}
            </p>
            <p className="mt-4 max-w-[400px] text-[13px] leading-[1.9] text-[#92a086]">
              {home?.introduction ||
                'Share what you have and where it’s located in Karachi. We’ll discuss a quotation and whether collection is practical.'}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a
                href={contact.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-3 rounded-md bg-[#c2f25b] px-5 py-3.5 text-[12px] font-bold text-[#19260f] transition hover:bg-[#d0ff73]"
              >
                <Icon name="chat" className="size-4" />
                WhatsApp Now
                <Icon name="northeast" className="ml-3 size-3.5" />
              </a>
              <a
                href={contact.phone}
                className="inline-flex items-center gap-3 rounded-md border border-[#3b4932] px-5 py-3.5 text-[12px] font-semibold text-[#d4dfc9] hover:bg-[#1a2616]"
              >
                <Icon name="phone" className="size-4 text-[#c2f25b]" />
                Call Now
              </a>
            </div>
            <Link
              href="#quote"
              className="mt-5 inline-flex items-center gap-2 border-b border-[#4a5f35] pb-1 text-[11px] text-[#a9bc96]"
            >
              <Icon name="camera" className="size-3.5" />
              Send photos for a scrap price estimate
              <Icon name="arrow" className="ml-2 size-3.5" />
            </Link>
            <div className="mt-8 flex flex-wrap items-center gap-5 text-[9px] text-[#7f9371]">
              <span className="flex items-center gap-1.5">
                <Icon name="check" className="size-3 text-[#c2f25b]" />
                No-obligation enquiries
              </span>
              <span className="flex items-center gap-1.5">
                <Icon name="check" className="size-3 text-[#c2f25b]" />
                Homes to factories
              </span>
              <span className="flex items-center gap-1.5">
                <Icon name="check" className="size-3 text-[#c2f25b]" />
                Karachi based
              </span>
            </div>
          </div>
          <div className="relative mx-auto mt-6 w-full max-w-[510px] lg:mt-0">
            <div className="absolute inset-8 rounded-full bg-[#86bc3a]/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-[24px] border border-[#33472a] bg-[#0b100a] p-5">
              <div className="flex items-center justify-between px-1 text-[8px] font-semibold uppercase tracking-[1.8px] text-[#788c6b]">
                <span>Old material. New possibilities.</span>
                <Icon name="recycle" className="size-5 text-[#9fc565]" />
              </div>
              <div className="relative mx-auto aspect-square max-h-[400px]">
                {hero?.url ? (
                  <Image
                    src={hero.url}
                    alt={hero.alt}
                    title="Farooq Scrap Center promotional brand mark"
                    fill
                    priority
                    sizes="(max-width: 1024px) 90vw, 480px"
                    className="object-contain p-1"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-[#91af6e]">
                    <Icon name="recycle" className="size-40" />
                  </div>
                )}
              </div>
              <div className="flex items-center justify-between border-t border-[#26351f] px-1 pt-4">
                <div>
                  <p className="text-[11px] font-medium text-[#dce7d1]">
                    A second life starts with a conversation.
                  </p>
                  <p className="mt-1 text-[8px] text-[#6e825e]">
                    Reference-site promotional illustration
                  </p>
                </div>
                <span className="ml-3 flex size-8 shrink-0 items-center justify-center rounded-full border border-[#425a2c] text-[#c2f25b]">
                  <Icon name="northeast" className="size-4" />
                </span>
              </div>
            </div>
            <span className="absolute -left-4 bottom-20 hidden items-center gap-3 rounded-lg border border-[#47622f] bg-[#1d2c15] px-4 py-3.5 shadow-xl sm:flex">
              <span className="flex size-8 items-center justify-center rounded-full bg-[#c2f25b] text-[#233613]">
                <Icon name="camera" className="size-4" />
              </span>
              <span>
                <strong className="block text-[11px] font-semibold text-[#ebf1e4]">
                  Snap it. Share it. Sell it.
                </strong>
                <span className="mt-1 block text-[9px] text-[#91a87d]">
                  Your photos. Our starting point.
                </span>
              </span>
            </span>
          </div>
        </div>
      </section>
      <section aria-label="Our approach" className="border-b border-[#283522] bg-[#172112]">
        <div className="mx-auto grid max-w-[1360px] grid-cols-2 gap-6 px-5 py-6 sm:px-10 lg:grid-cols-5">
          {[
            ['scale', 'Material-based quotes', 'Grade, quality & quantity'],
            ['truck', 'Pickup, where available', 'Check your area & timing'],
            ['shield', 'Transparent weighing', 'Inspect before agreement'],
            ['check', 'Payment on agreement', 'Confirm the terms first'],
            ['pin', 'Local to Karachi', 'Garden East · Lasbella'],
          ].map(([icon, title, note]) => (
            <div key={title} className="flex items-center gap-3">
              <Icon name={icon} className="size-6 shrink-0 text-[#aacf73]" />
              <div>
                <h2 className="text-[10px] font-semibold text-[#d5dfcb]">{title}</h2>
                <p className="mt-1 text-[9px] text-[#758969]">{note}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto max-w-[1360px] px-5 py-16 sm:px-10">
        <SectionHeading
          eyebrow="Less clutter. More possibility."
          title={
            <>
              Big clear-out or a small pile.
              <br />
              There’s a place to start.
            </>
          }
          description={copy(
            'What we buy',
            'Scrap buying enquiries for homes, workplaces, institutions and industry.',
          )}
          link="/services"
          label="Explore all services"
        />
        <div className="mt-8">
          <ContentCards pages={services} />
        </div>
      </section>
      <section className="border-y border-[#283622] bg-[#111b0f]">
        <div className="mx-auto grid max-w-[1360px] gap-10 px-5 py-14 sm:px-10 lg:grid-cols-[.9fr_1.1fr]">
          <div>
            <Eyebrow>Today’s value starts with the details</Eyebrow>
            <h2 className="mt-4 max-w-md text-[36px] font-medium leading-[1.12] tracking-[-1.5px]">
              Know your material.
              <br />
              <span className="text-[#c2f25b]">Get a clearer quotation.</span>
            </h2>
            <p className="mt-5 max-w-sm text-[12px] leading-7 text-[#8ca17e]">
              {copy(
                'How your material is valued',
                'Grade, condition, net weight and collection arrangements affect the offer.',
              )}
            </p>
            <Link
              href="/scrap-rates"
              className="mt-7 inline-flex items-center gap-5 rounded-md border border-[#50663b] px-5 py-3 text-[11px] font-semibold text-[#c2f25b]"
            >
              Explore scrap rates
              <Icon name="northeast" className="size-3.5" />
            </Link>
          </div>
          <div className="overflow-hidden rounded-xl border border-[#344629]">
            {rates.slice(0, 4).map((rate, i) => (
              <div
                key={rate.id}
                className={`flex items-center justify-between gap-4 px-6 py-5 ${i ? 'border-t border-[#2a3a21]' : ''}`}
              >
                <div>
                  <p className="text-[13px] font-semibold text-[#dfe9d5]">{rate.name}</p>
                  <p className="mt-1 text-[10px] text-[#748b65]">
                    {rate.localName} · Grade & condition apply
                  </p>
                </div>
                <a
                  href={contact.whatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-[10px] text-[#bad79c]"
                >
                  Ask for today’s rate
                  <Icon name="arrow" className="size-3.5" />
                </a>
              </div>
            ))}
            {!rates.length && (
              <div className="p-8 text-sm text-[#a7bc94]">
                Rates are confirmed for the actual material.{' '}
                <a className="underline" href={contact.whatsapp}>
                  Ask the Farooq team.
                </a>
              </div>
            )}
            <div className="border-t border-[#2a3a21] bg-[#192614] px-6 py-3 text-[9px] text-[#80966f]">
              No made-up prices. No outdated rates presented as today’s.
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-[1360px] px-5 py-16 sm:px-10">
        <SectionHeading
          eyebrow="What’s in your scrap?"
          title="Every material has another chapter."
          description={copy(
            'Where to look up your material',
            'Explore the material directory before you sell.',
          )}
          link="/materials"
          label="What we purchase"
        />
        <div className="mt-8">
          <ContentCards pages={materials} compact />
        </div>
      </section>
      <section className="border-y border-[#263421] bg-[#151f11]">
        <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-10">
          <div className="mb-10 text-center">
            <Eyebrow>Simple steps. Clearer decisions.</Eyebrow>
            <h2 className="mt-3 text-[34px] font-medium tracking-[-1.3px]">
              From your first photo to the final handshake.
            </h2>
          </div>
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
            {[
              [
                '01',
                'chat',
                'Call or WhatsApp',
                'Say hello. Tell us what you’re looking to sell and ask any initial questions.',
              ],
              [
                '02',
                'camera',
                'Share photos & location',
                'Send clear pictures, your Karachi area, and the approximate quantity.',
              ],
              [
                '03',
                'truck',
                'Agree the collection',
                'Discuss the estimate, access, timing and availability before booking.',
              ],
              [
                '04',
                'scale',
                'Inspect, weigh & agree',
                'Final quality, net weight, rate and payment terms are agreed together.',
              ],
            ].map(([n, icon, title, body]) => (
              <div key={n} className="border-l border-[#3b512c] pl-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#92b16c]">{n} /</span>
                  <Icon name={icon} className="size-5 text-[#c2f25b]" />
                </div>
                <h3 className="mt-6 text-[16px] font-semibold">{title}</h3>
                <p className="mt-3 text-[11px] leading-6 text-[#859b75]">{copy(title, body)}</p>
              </div>
            ))}
          </div>
          <p className="mt-8 text-center text-[9px] text-[#6b825a]">
            Photos support an estimate. Final prices depend on inspection, actual material quality,
            quantity, and agreement.
          </p>
        </div>
      </section>
      <section className="mx-auto max-w-[1360px] px-5 py-16 sm:px-10">
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div className="lg:sticky lg:top-8">
            <Eyebrow>Ask about collection</Eyebrow>
            <h2 className="mt-4 max-w-md text-[44px] font-medium leading-[1.1] tracking-[-2px]">
              A picture is worth
              <br />
              <span className="text-[#c2f25b]">a better starting point.</span>
            </h2>
            <p className="mt-6 max-w-sm text-[13px] leading-7 text-[#8fa47f]">
              {copy(
                'Send a quote request',
                'Share photographs and an item list so we can discuss whether a collection might work.',
              )}
            </p>
            <div className="mt-8 space-y-4">
              {[
                [
                  'camera',
                  'Clear photos, useful details',
                  'Show the complete lot, close-ups and material labels.',
                ],
                [
                  'shield',
                  'Your photographs stay private',
                  'Uploads are available to the business team, not the public gallery.',
                ],
                [
                  'clock',
                  'A time that’s actually agreed',
                  'Availability depends on area, quantity, access and schedule; an enquiry does not reserve a time.',
                ],
              ].map(([icon, title, note]) => (
                <div key={title} className="flex gap-3">
                  <Icon name={icon} className="mt-1 size-5 shrink-0 text-[#b4d68f]" />
                  <div>
                    <h3 className="text-xs font-semibold text-[#d5e1ca]">{title}</h3>
                    <p className="mt-1 text-[10px] leading-6 text-[#798f6b]">{copy(title, note)}</p>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-8 text-xs text-[#9eb98a]">
              Prefer to talk?{' '}
              <a className="ml-1 font-semibold text-[#c2f25b]" href={contact.phone}>
                {contact.display}
              </a>
            </p>
          </div>
          <QuoteForm whatsapp={contact.whatsapp} />
        </div>
      </section>
      <section className="border-y border-[#2b3b23] bg-[#111b0e]">
        <div className="mx-auto max-w-[1360px] px-5 py-14 sm:px-10">
          <SectionHeading
            eyebrow="Your city. Your neighbourhood."
            title="Karachi, let’s talk scrap."
            description="From Garden East to your locality, tell us where you are. Pickup is confirmed for each enquiry—not promised for every area."
            link="/locations"
            label="View area guidance"
          />
          <div className="mt-7 flex flex-wrap gap-2">
            {[
              'Garden East',
              'DHA / Defence',
              'Clifton',
              'PECHS',
              'Gulshan-e-Iqbal',
              'Gulistan-e-Jauhar',
              'North Nazimabad',
              'Korangi',
              'Landhi',
              'Malir',
              'Saddar',
              'SITE Area',
            ].map((area) => (
              <a
                key={area}
                href={`${contact.whatsapp.split('?')[0]}?text=${encodeURIComponent(`I have scrap in ${area}, Karachi. Can you check pickup availability?`)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-full border border-[#35482b] px-4 py-2.5 text-[10px] text-[#a4bb91] transition hover:border-[#a4ce6d] hover:text-[#c2f25b]"
              >
                <Icon name="pin" className="size-3" />
                {area}
                <Icon name="northeast" className="ml-1 size-3 opacity-60" />
              </a>
            ))}
          </div>
          <p className="mt-5 text-[9px] text-[#6e855e]">
            {copy(
              'Karachi service-area enquiries',
              `Enquiry destinations are not branches. Our listed address is ${business?.address || 'in Lasbella, Garden East'}.`,
            )}
          </p>
        </div>
      </section>
      {gallery.length > 0 && (
        <section className="mx-auto max-w-[1360px] px-5 py-16 sm:px-10">
          <SectionHeading
            eyebrow="From the Farooq collection"
            title="See the possibilities."
            description={copy(
              'About the images',
              'These illustrations describe material categories and are not records of completed work.',
            )}
            link="/images"
            label="Open the gallery"
          />
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {gallery
              .filter((g) => ['appliances', 'industrial', 'materials'].includes(g.category))
              .slice(0, 3)
              .map((item) => {
                const image = typeof item.image === 'object' ? item.image : null
                return (
                  image?.url && (
                    <Link
                      href="/images"
                      key={item.id}
                      className="group overflow-hidden rounded-xl border border-[#2c3c24] bg-[#0a1009]"
                    >
                      <div className="relative aspect-[1.4]">
                        <Image
                          src={image.url}
                          alt={image.alt}
                          title={item.title}
                          fill
                          sizes="(max-width: 640px) 100vw, 400px"
                          className="object-contain p-4 transition group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex items-center justify-between border-t border-[#283a20] px-5 py-4">
                        <span className="text-[12px] font-medium text-[#c7d8ba]">{item.title}</span>
                        <Icon name="northeast" className="size-4 text-[#b6d297]" />
                      </div>
                    </Link>
                  )
                )
              })}
          </div>
        </section>
      )}
      <section className="mx-auto max-w-[1360px] px-5 pb-16 pt-3 sm:px-10">
        <SectionHeading
          eyebrow="Know before you sell"
          title="A little knowledge. A better decision."
          description={copy('Practical scrap-selling guides', '')}
          link="/guides"
          label="Explore the guides"
        />
        <div className="mt-8">
          <ContentCards pages={pages.filter((p) => p.category === 'guide').slice(0, 3)} />
        </div>
      </section>
      <section className="mx-5 mb-16 overflow-hidden rounded-xl border border-[#4d682e] bg-[#c2f25b] sm:mx-10">
        <div className="mx-auto flex max-w-[1220px] flex-col justify-between gap-7 px-6 py-10 sm:px-10 md:flex-row md:items-center">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[2px] text-[#567532]">
              Apka scrap. Hamare kaam.
            </p>
            <h2 className="mt-3 text-[35px] font-semibold leading-tight tracking-[-1.5px] text-[#17260d]">
              Got scrap? Let’s make something of it.
            </h2>
            <p className="mt-3 text-xs text-[#506f2c]">
              Your photographs, approximate quantity and Karachi location are a great start.
            </p>
          </div>
          <a
            href={contact.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex w-fit shrink-0 items-center gap-3 rounded-md bg-[#192a10] px-6 py-4 text-xs font-semibold text-[#d8f1c0]"
          >
            <Icon name="chat" className="size-4" />
            WhatsApp for a quote
            <Icon name="northeast" className="ml-3 size-4" />
          </a>
        </div>
      </section>
    </main>
  )
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-[9px] font-semibold uppercase tracking-[2px] text-[#9cbd76]">{children}</p>
  )
}
function SectionHeading({
  eyebrow,
  title,
  description,
  link,
  label,
}: {
  eyebrow: string
  title: React.ReactNode
  description?: string
  link: string
  label: string
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-5">
      <div>
        <Eyebrow>{eyebrow}</Eyebrow>
        <h2 className="mt-3 text-[32px] font-medium leading-[1.15] tracking-[-1.25px] text-[#eaf0e2] sm:text-[36px]">
          {title}
        </h2>
        {description && (
          <p className="mt-3 max-w-xl text-[11px] leading-6 text-[#819774]">{description}</p>
        )}
      </div>
      <Link
        href={link}
        className="mb-1 flex items-center gap-4 border-b border-[#455f31] pb-2 text-[10px] font-medium text-[#afce91]"
      >
        {label}
        <Icon name="northeast" className="size-3.5" />
      </Link>
    </div>
  )
}
