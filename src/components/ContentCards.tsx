import Image from 'next/image'
import Link from 'next/link'
import { Icon } from './Icon'
import { hrefFor } from '@/lib/site-content'
import type { Content } from '@/payload-types'

export function ContentCards({ pages, compact = false }: { pages: Content[]; compact?: boolean }) {
  return (
    <div
      className={`grid gap-4 ${compact ? 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-6' : 'md:grid-cols-2 lg:grid-cols-3'}`}
    >
      {pages.map((page) => {
        const image = page.hero && typeof page.hero === 'object' ? page.hero : null
        return (
          <Link
            href={hrefFor(page.slug)}
            key={page.id}
            className={`group flex flex-col rounded-xl border border-[#293526] bg-[#141d13] transition hover:border-[#668744] ${compact ? 'min-h-[205px] p-5' : 'min-h-[245px] p-7'}`}
          >
            {image?.url ? (
              <div
                className={`relative mb-5 ${compact ? 'size-20' : 'size-24'} overflow-hidden rounded-full`}
              >
                <Image
                  src={image.url}
                  alt={image.alt}
                  fill
                  sizes="100px"
                  className="object-contain"
                />
              </div>
            ) : (
              <span className="mb-6 flex size-11 items-center justify-center rounded-lg bg-[#c2f25b]/10 text-[#c2f25b]">
                <Icon name={page.icon || 'leaf'} className="size-6" />
              </span>
            )}
            <h3
              className={`${compact ? 'text-sm' : 'text-[19px]'} font-semibold tracking-tight text-[#e8eee1]`}
            >
              {page.title}
            </h3>
            {!compact && (
              <p className="mt-3 line-clamp-3 text-[12px] leading-6 text-[#8f9f83]">
                {page.description}
              </p>
            )}
            <span className="mt-auto flex items-center justify-between pt-5 text-[10px] font-medium text-[#b7cf98]">
              <span>{compact ? 'Explore material' : 'View details'}</span>
              <Icon name="northeast" className="size-4" />
            </span>
          </Link>
        )
      })}
    </div>
  )
}
