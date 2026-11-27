'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Icon } from './Icon'

export type KnowledgeItem = {
  id: string
  question: string
  answer: string
  category: string
  subcategory?: string | null
  spokenVariant?: string | null
  relatedPage?: { slug?: string | null; title?: string | null } | string | null
}

export function KnowledgeExplorer({
  initialItems,
  categories,
  initialTotal,
}: {
  initialItems: KnowledgeItem[]
  categories: string[]
  initialTotal: number
}) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [page, setPage] = useState(1)
  const [visible, setVisible] = useState(initialItems)
  const [total, setTotal] = useState(initialTotal)
  const [pageCount, setPageCount] = useState(Math.max(1, Math.ceil(initialTotal / 24)))
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      setLoading(true)
      try {
        const params = new URLSearchParams({ q: query, category, page: String(page) })
        const response = await fetch(`/knowledge-base/search?${params}`, {
          signal: controller.signal,
        })
        if (!response.ok) return
        const result = (await response.json()) as {
          items: KnowledgeItem[]
          total: number
          page: number
          pageCount: number
        }
        setVisible(result.items)
        setTotal(result.total)
        setPage(result.page)
        setPageCount(result.pageCount)
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }, 180)

    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [category, page, query])

  return (
    <div>
      <div className="grid gap-3 rounded-xl border border-[#34492a] bg-[#121d10] p-4 md:grid-cols-[1fr_250px]">
        <label className="relative">
          <span className="sr-only">Search the knowledge base</span>
          <Icon
            name="search"
            className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-[#7e9b68]"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value)
              setPage(1)
            }}
            placeholder="Search questions, materials, pricing, or pickup…"
            className="w-full rounded-md border border-[#3d5330] bg-[#0b120a] py-3.5 pl-11 pr-4 text-sm text-[#edf3e7] placeholder:text-[#687d5b] focus:border-[#c2f25b] focus:outline-none"
          />
        </label>
        <label>
          <span className="sr-only">Filter by category</span>
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value)
              setPage(1)
            }}
            className="h-full w-full rounded-md border border-[#3d5330] bg-[#0b120a] px-4 py-3.5 text-sm text-[#dce7d4] focus:border-[#c2f25b] focus:outline-none"
          >
            <option value="all">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item.charAt(0).toUpperCase() + item.slice(1)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[#829874]">
        <p>
          Showing {visible.length} of {total} matching questions
        </p>
        <p>
          Page {page} of {pageCount}
          {loading ? ' · Updating…' : ''}
        </p>
      </div>
      <div className="mt-5 space-y-3">
        {visible.map((item) => {
          const related = typeof item.relatedPage === 'object' ? item.relatedPage : null
          return (
            <details
              key={item.id}
              className="group rounded-lg border border-[#304326] bg-[#111b0f] open:border-[#58763d]"
            >
              <summary className="flex list-none items-start justify-between gap-5 px-5 py-4 text-[14px] font-medium text-[#dfe9d7]">
                <span>
                  <span className="mb-2 block text-[8px] font-semibold uppercase tracking-[1.6px] text-[#91af77]">
                    {item.category}
                    {item.subcategory ? ` · ${item.subcategory}` : ''}
                  </span>
                  {item.question}
                </span>
                <Icon
                  name="plus"
                  className="mt-1 size-4 shrink-0 text-[#c2f25b] transition group-open:rotate-45"
                />
              </summary>
              <div className="border-t border-[#2c3d23] px-5 py-5">
                <p className="max-w-4xl whitespace-pre-line text-[13px] leading-7 text-[#96aa86]">
                  {item.answer}
                </p>
                {related?.slug && (
                  <Link
                    href={related.slug === 'home' ? '/' : `/${related.slug}`}
                    className="mt-4 inline-flex items-center gap-2 text-[11px] font-semibold text-[#c2f25b]"
                  >
                    Read {related.title || 'the related guide'}
                    <Icon name="arrow" className="size-3.5" />
                  </Link>
                )}
              </div>
            </details>
          )
        })}
        {!visible.length && (
          <div className="rounded-lg border border-[#34492a] bg-[#111b0f] p-8 text-center">
            <h2 className="text-xl font-medium">No exact match yet</h2>
            <p className="mt-3 text-sm text-[#8fa280]">
              Try a broader term or ask the Farooq team about your specific items.
            </p>
            <Link href="/contact" className="mt-5 inline-flex text-xs font-semibold text-[#c2f25b]">
              Ask a question
            </Link>
          </div>
        )}
      </div>
      {pageCount > 1 && (
        <nav
          aria-label="Knowledge base pagination"
          className="mt-8 flex items-center justify-center gap-3"
        >
          <button
            type="button"
            disabled={page === 1 || loading}
            onClick={() => setPage((value) => Math.max(1, value - 1))}
            className="rounded-md border border-[#425a33] px-4 py-2.5 text-xs text-[#c4d4b6] disabled:opacity-40"
          >
            Previous
          </button>
          <span className="text-xs text-[#839776]">
            {page} / {pageCount}
          </span>
          <button
            type="button"
            disabled={page === pageCount || loading}
            onClick={() => setPage((value) => Math.min(pageCount, value + 1))}
            className="rounded-md border border-[#425a33] px-4 py-2.5 text-xs text-[#c4d4b6] disabled:opacity-40"
          >
            Next
          </button>
        </nav>
      )}
    </div>
  )
}
