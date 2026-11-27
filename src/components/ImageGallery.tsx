'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Icon } from './Icon'
import type { Gallery } from '@/payload-types'

export function ImageGallery({ images }: { images: Gallery[] }) {
  const [category, setCategory] = useState('all')
  const [selected, setSelected] = useState<Gallery | null>(null)
  const filtered = images.filter((image) => category === 'all' || image.category === category)
  const preview = selected?.image && typeof selected.image === 'object' ? selected.image : null
  return (
    <section>
      <h2 className="mb-5 text-2xl font-medium tracking-tight text-[#dcebd1]">
        Find your material.
      </h2>
      <div className="mb-7 flex flex-wrap gap-2">
        {['all', 'materials', 'appliances', 'commercial', 'industrial', 'brand'].map((c) => (
          <button
            type="button"
            key={c}
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={`rounded-full border px-4 py-2 text-[11px] capitalize ${category === c ? 'border-[#c2f25b] bg-[#c2f25b] font-semibold text-[#19280e]' : 'border-[#34462b] text-[#a1b18f] hover:border-[#739552]'}`}
          >
            {c === 'all' ? 'All images' : c}
          </button>
        ))}
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((item) => {
          const image = typeof item.image === 'object' ? item.image : null
          return (
            image?.url && (
              <figure
                key={item.id}
                className="overflow-hidden rounded-xl border border-[#2f4027] bg-[#111b10]"
              >
                <button
                  onClick={() => setSelected(item)}
                  className="relative block aspect-[1.1] w-full bg-[#090e08] p-4"
                  aria-label={`Enlarge ${item.title}`}
                >
                  <Image
                    src={image.url}
                    alt={image.alt}
                    title={item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 350px"
                    className="object-contain p-4"
                  />
                  <span className="absolute right-3 top-3 rounded-full border border-white/10 bg-[#101b0b] p-2 text-[#c2f25b]">
                    <Icon name="northeast" className="size-3" />
                  </span>
                </button>
                <figcaption className="p-5">
                  <h3 className="text-sm font-semibold">{item.title}</h3>
                  <p className="mt-2 text-[10px] leading-5 text-[#8fa080]">{item.caption}</p>
                  <span className="mt-3 block text-[8px] uppercase tracking-[1.4px] text-[#6e885b]">
                    {item.imageKind === 'business-photograph'
                      ? 'Business photograph'
                      : 'Promotional illustration'}
                  </span>
                  {item.sourceURL && /^https?:\/\//.test(item.sourceURL) && (
                    <a
                      href={item.sourceURL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 inline-block text-[10px] text-[#8fa080] underline underline-offset-4"
                      aria-label={`Original artwork: ${item.title}`}
                    >
                      Original artwork
                    </a>
                  )}
                </figcaption>
              </figure>
            )
          )
        })}
      </div>
      {!filtered.length && (
        <p className="rounded-lg border border-[#34452b] p-8 text-sm text-[#9db18d]">
          No approved images in this category yet.
        </p>
      )}
      {selected && preview?.url && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={selected.title}
          onKeyDown={(e) => {
            if (e.key === 'Escape') setSelected(null)
          }}
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/95 p-5"
        >
          <button
            autoFocus
            type="button"
            onClick={() => setSelected(null)}
            className="absolute right-5 top-5 flex items-center gap-2 rounded border border-white/20 px-4 py-2 text-sm"
          >
            <Icon name="close" className="size-4" />
            Close
          </button>
          <div className="relative h-[72vh] w-full max-w-3xl">
            <Image
              src={preview.url}
              alt={preview.alt}
              title={selected.title}
              fill
              sizes="(max-width: 768px) 100vw, 768px"
              className="object-contain"
            />
          </div>
          <p className="mt-3 text-sm">{selected.title}</p>
          <p className="mt-2 text-xs text-[#91a57d]">
            Promotional artwork is not proof of premises, equipment ownership, or staff.
          </p>
        </div>
      )}
    </section>
  )
}
