'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Icon } from './Icon'

export function SiteSearch({
  pages,
}: {
  pages: { title: string; slug: string; category: string }[]
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const results = pages.filter((p) =>
    `${p.title} ${p.category}`.toLowerCase().includes(query.trim().toLowerCase()),
  )
  return (
    <>
      <button
        type="button"
        aria-label="Search the website"
        onClick={() => setOpen(true)}
        className="p-2 text-[#a6bd92]"
      >
        <svg
          className="size-[19px]"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          aria-hidden="true"
        >
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="m16 16 5 5" />
        </svg>
      </button>
      {open && (
        <div
          className="fixed inset-0 z-50 flex justify-center bg-[#0b2a22]/60 px-5 pt-[12vh]"
          onKeyDown={(e) => {
            if (e.key === 'Escape') setOpen(false)
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Search resources"
            onKeyDown={(e) => {
              if (e.key !== 'Tab') return
              const focusable =
                e.currentTarget.querySelectorAll<HTMLElement>('button, input, a[href]')
              const first = focusable[0]
              const last = focusable[focusable.length - 1]
              if (e.shiftKey && document.activeElement === first) {
                e.preventDefault()
                last?.focus()
              }
              if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault()
                first?.focus()
              }
            }}
            className="h-fit max-h-[75vh] w-full max-w-2xl overflow-auto rounded-xl border border-[#3c542c] bg-[#14200f] p-6 text-[#e3edd9] shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold">Find what you need</h2>
              <button
                autoFocus
                type="button"
                className="rounded border border-[#526b3c] px-3 py-1 text-xs"
                onClick={() => setOpen(false)}
              >
                Close
              </button>
            </div>
            <label className="mt-6 block text-xs font-medium" htmlFor="site-search">
              Search materials, services, and guides
            </label>
            <input
              id="site-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Try copper, pickup, or scrap rates…"
              className="mt-2 w-full rounded-md border border-[#455c33] bg-[#0b1508] p-4 text-sm"
            />
            <p className="my-4 text-xs text-[#8fa77b]">{results.length} resources</p>
            <ul className="divide-y divide-[#314525]">
              {results.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={`/${p.slug}`}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between gap-5 py-4"
                  >
                    <span>
                      <span className="block text-sm font-medium">{p.title}</span>
                      <span className="text-[10px] uppercase tracking-wider text-[#8aa271]">
                        {p.category}
                      </span>
                    </span>
                    <Icon name="arrow" className="size-4" />
                  </Link>
                </li>
              ))}
            </ul>
            {!results.length && (
              <p className="py-6 text-sm">
                No matching resources. Try another material or{' '}
                <Link onClick={() => setOpen(false)} href="/contact" className="underline">
                  ask us a question
                </Link>
                .
              </p>
            )}
          </div>
        </div>
      )}
    </>
  )
}

export function MobileNav({ links }: { links: { label: string; href: string }[] }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="lg:hidden">
      <button
        type="button"
        className="p-2"
        aria-expanded={open}
        aria-controls="mobile-navigation"
        aria-label={open ? 'Close navigation' : 'Open navigation'}
        onClick={() => setOpen(!open)}
      >
        <Icon name={open ? 'plus' : 'menu'} className={`size-5 ${open ? 'rotate-45' : ''}`} />
      </button>
      {open && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="absolute inset-x-0 top-full grid gap-1 border-b border-[#394d2c] bg-[#131f0e] p-5 text-[#d8e4cc] shadow-xl"
        >
          {links.map((item) => (
            <Link
              onClick={() => setOpen(false)}
              key={item.href}
              href={item.href}
              className="p-3 text-sm"
            >
              {item.label}
            </Link>
          ))}
          <Link
            href="/contact"
            onClick={() => setOpen(false)}
            className="rounded bg-[#c2f25b] p-3 text-sm font-semibold text-[#18290c]"
          >
            Get a free quote
          </Link>
        </nav>
      )}
    </div>
  )
}
