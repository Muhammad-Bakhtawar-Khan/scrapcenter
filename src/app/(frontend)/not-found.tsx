import Link from 'next/link'
import { Icon } from '@/components/Icon'

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[55vh] max-w-2xl flex-col items-center justify-center px-5 py-16 text-center"
    >
      <span className="font-mono text-xs tracking-[4px] text-[#8db66b]">404 / NOT FOUND</span>
      <span className="mt-7 flex size-16 items-center justify-center rounded-full border border-[#415d2c] bg-[#182713] text-[#c2f25b]">
        <Icon name="recycle" className="size-8" />
      </span>
      <h1 className="mt-7 text-4xl font-medium tracking-tight text-[#e6f0dd]">
        This page has moved on.
      </h1>
      <p className="mt-4 max-w-md text-sm leading-7 text-[#8ca67a]">
        The link doesn’t lead to a published resource. Try the material directory or contact the
        Farooq team about your scrap.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          className="rounded bg-[#c2f25b] px-5 py-3 text-xs font-semibold text-[#1a2c0e]"
          href="/"
        >
          Back to home
        </Link>
        <Link
          className="rounded border border-[#415d2c] px-5 py-3 text-xs text-[#b6d39e]"
          href="/materials"
        >
          Explore materials
        </Link>
        <Link
          className="rounded border border-[#415d2c] px-5 py-3 text-xs text-[#b6d39e]"
          href="/contact"
        >
          Contact us
        </Link>
      </div>
    </main>
  )
}
