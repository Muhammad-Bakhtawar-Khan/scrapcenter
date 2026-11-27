import Link from 'next/link'
import Image from 'next/image'
import { Icon } from './Icon'
import { getBusiness, getContent } from '@/lib/site-content'
import { contactFor } from '@/lib/contact'
import { MobileNav, SiteSearch } from './SiteSearch'

export function Logo({
  light = true,
  image,
}: {
  light?: boolean
  image?: { url?: string | null; alt?: string | null } | null
}) {
  return (
    <Link
      href="/"
      aria-label="Farooq Scrap Center home"
      className={`flex shrink-0 items-center gap-2.5 ${light ? 'text-[#f2f5ee]' : 'text-[#142013]'}`}
    >
      <span className="relative flex size-11 items-center justify-center overflow-hidden rounded-lg border border-[#c2f25b]/40 bg-black">
        {image?.url ? (
          <Image
            src={image.url}
            alt={image.alt || 'Farooq Scrap Center original brand artwork'}
            fill
            sizes="44px"
            className="object-contain"
          />
        ) : (
          <span className="text-lg font-extrabold text-[#c2f25b]">F</span>
        )}
      </span>
      <span className="leading-none">
        <span className="block text-[26px] font-extrabold tracking-[-1.7px]">
          FAROOQ<span className="text-[#c2f25b]">.</span>
        </span>
        <span className="mt-1.5 block text-[8px] font-semibold tracking-[2.1px] text-[#b6c0ad]">
          SCRAP CENTER · KARACHI
        </span>
      </span>
    </Link>
  )
}

const navigation = [
  { label: 'Home', href: '/' },
  { label: 'About Us', href: '/about' },
  { label: 'Services', href: '/services' },
  { label: 'Rates', href: '/scrap-rates' },
  { label: 'Products', href: '/materials' },
  { label: 'Reviews', href: '/reviews' },
  { label: 'Gallery', href: '/images' },
  { label: 'FAQs', href: '/faq' },
  { label: 'Knowledge', href: '/knowledge-base' },
  { label: 'Contact', href: '/contact' },
]

export async function Header() {
  const [business, pages] = await Promise.all([getBusiness(), getContent()])
  const contact = contactFor(business)
  const home = pages.find((page) => page.slug === 'home')
  const logoImage = home?.hero && typeof home.hero === 'object' ? home.hero : null
  return (
    <>
      <div className="border-b border-white/[.06] bg-[#151d14] text-[#a9b69e]">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-4 px-5 py-2 text-[10px] sm:px-10">
          <span className="flex items-center gap-2">
            <span className="size-1.5 rounded-full bg-[#c2f25b]" />
            Apka Scrap. Hamare Kaam.
          </span>
          <span className="hidden items-center gap-1.5 sm:flex">
            <Icon name="pin" className="size-3" /> Garden East, Karachi
            <span className="ml-5 border-l border-white/15 pl-5">
              {business?.hours || 'Get in touch to plan your collection'}
            </span>
          </span>
          <Link href="/contact#quote" className="flex items-center gap-2 text-[#c2f25b]">
            Send photos for an estimate
            <Icon name="arrow" className="size-3" />
          </Link>
        </div>
      </div>
      <header className="relative z-40 border-b border-white/[.07] bg-[#0d130e]">
        <div className="mx-auto flex h-[86px] max-w-[1360px] items-center justify-between gap-5 px-5 sm:px-10">
          <Logo image={logoImage} />
          <nav aria-label="Main navigation" className="hidden items-center gap-4 lg:flex">
            {navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[12px] font-medium text-[#b2bbac] transition hover:text-[#c2f25b]"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-4">
            <div className="hidden xl:block">
              <SiteSearch
                pages={pages
                  .filter((p) => p.slug !== 'home')
                  .map((p) => ({ title: p.title, slug: p.slug, category: p.category }))}
              />
            </div>
            {business?.ownerConfirmed && (
              <a
                href={contact.phone}
                className="hidden items-center gap-2 text-[12px] font-semibold text-[#e6ece0] xl:flex"
              >
                <Icon name="phone" className="size-4 text-[#c2f25b]" />
                {contact.display}
              </a>
            )}
            <a
              href={contact.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-2 rounded-md bg-[#c2f25b] px-4 py-3 text-[11px] font-bold text-[#172310] transition hover:bg-[#d4ff7c] sm:flex"
            >
              <Icon name="chat" className="size-4" /> WhatsApp Now{' '}
              <Icon name="northeast" className="ml-2 size-3.5" />
            </a>
            <MobileNav links={navigation} />
          </div>
        </div>
      </header>
    </>
  )
}

export async function Footer() {
  const [business, pages] = await Promise.all([getBusiness(), getContent()])
  const contact = contactFor(business)
  const home = pages.find((page) => page.slug === 'home')
  const logoImage = home?.hero && typeof home.hero === 'object' ? home.hero : null
  return (
    <>
      <footer className="border-t border-white/[.08] bg-[#090f0a] pb-20 text-[#edf2e7] md:pb-0">
        <div className="mx-auto grid max-w-[1360px] gap-10 px-5 py-14 sm:px-10 md:grid-cols-[1.6fr_1fr_1fr_1.4fr]">
          <div>
            <Logo image={logoImage} />
            <p className="mt-6 max-w-64 text-[12px] leading-6 text-[#8e9b85]">
              Your scrap has another chapter.
              <br />
              Let’s help you start it.
            </p>
            <p className="mt-5 text-[11px] font-medium text-[#c2f25b]">Apka Scrap. Hamare Kaam.</p>
          </div>
          <FooterColumn
            title="The scrap center"
            links={[
              ['About us', '/about'],
              ['Our services', '/services'],
              ['What we purchase', '/materials'],
              ['Scrap rates', '/scrap-rates'],
              ['Karachi service areas', '/locations'],
            ]}
          />
          <FooterColumn
            title="Good to know"
            links={[
              ['Customer reviews', '/reviews'],
              ['Images & gallery', '/images'],
              ['Selling guides', '/guides'],
              ['Common questions', '/faq'],
              ['Contact us', '/contact'],
            ]}
          />
          <div>
            <h2 className="text-[12px] font-semibold">Find us in Karachi</h2>
            <p className="mt-5 text-[12px] font-medium">
              {business?.name || 'Farooq Scrap Center'}
            </p>
            <p className="mt-2 text-[11px] leading-6 text-[#8e9b85]">{business?.address}</p>
            <p className="mt-3 text-[11px] leading-6 text-[#8e9b85]">{business?.hours}</p>
            {business?.ownerConfirmed && (
              <a
                href={contact.phone}
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[#c2f25b]"
              >
                <Icon name="phone" className="size-4" />
                {contact.display}
              </a>
            )}
            <a
              href={contact.directions}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-3 flex w-fit items-center gap-2 text-[11px] text-[#b7c2ac]"
            >
              Get directions
              <Icon name="northeast" className="size-3" />
            </a>
          </div>
        </div>
        <div className="border-t border-white/[.07] bg-[#0d140e]">
          <div className="mx-auto flex max-w-[1360px] flex-col gap-1 px-5 py-5 sm:px-10">
            <p className="text-[10px] font-semibold uppercase tracking-[1.4px] text-[#a9bb98]">
              Website Designed &amp; Developed by{' '}
              <Link
                href="/developer"
                className="underline decoration-[#567340] underline-offset-4 hover:text-[#c2f25b]"
              >
                MBK Global
              </Link>
            </p>
            <p className="text-[10px] text-[#75836d]">Developer: Muhammad Bakhtawar Khan</p>
          </div>
        </div>
        <div className="border-t border-white/[.07]">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-5 py-5 text-[10px] text-[#75836d] sm:px-10">
            <span>
              © {new Date().getFullYear()} {business?.name || 'Farooq Scrap Center'}. All rights
              reserved.
            </span>
            <div className="flex gap-5">
              <Link href="/privacy">Privacy policy</Link>
              <Link href="/editorial-policy">Editorial policy</Link>
              <Link href="/sitemap">Sitemap</Link>
            </div>
            <span className="flex items-center gap-1.5">
              <Icon name="leaf" className="size-3" /> Recycle today. Better tomorrow.
            </span>
          </div>
        </div>
      </footer>
      {business?.ownerConfirmed && (
        <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-3 border-t border-[#c2f25b]/20 bg-[#101910]/95 p-2 pb-[max(8px,env(safe-area-inset-bottom))] text-[11px] font-semibold backdrop-blur md:hidden">
          <a
            href={contact.phone}
            className="flex items-center justify-center gap-2 py-3 text-[#eef3e8]"
          >
            <Icon name="phone" className="size-4" />
            Call now
          </a>
          <Link
            href="/contact#quote"
            className="flex items-center justify-center gap-2 py-3 text-[#eef3e8]"
          >
            <Icon name="camera" className="size-4" />
            Get a quote
          </Link>
          <a
            href={contact.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-2 rounded bg-[#c2f25b] py-3 text-[#14220c]"
          >
            <Icon name="chat" className="size-4" />
            WhatsApp
          </a>
        </div>
      )}
    </>
  )
}

function FooterColumn({ title, links }: { title: string; links: string[][] }) {
  return (
    <div>
      <h2 className="mb-5 text-[12px] font-semibold">{title}</h2>
      <ul className="space-y-3 text-[11px] text-[#8e9b85]">
        {links.map(([label, href]) => (
          <li key={href}>
            <Link href={href} className="transition hover:text-[#c2f25b]">
              {label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
