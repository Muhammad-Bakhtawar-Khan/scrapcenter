'use client'

import type { ImageLoaderProps } from 'next/image'

// Payload serves uploaded files through the same access-controlled URL on either backend.
export default function imageLoader({ src, width, quality }: ImageLoaderProps) {
  if (!/^\/api\/media\/file\//.test(src)) return src
  const [path, query] = src.split('?', 2)
  const params = new URLSearchParams(query)
  params.set('w', String(width))
  if (quality) params.set('q', String(quality))
  return `${path}?${params}`
}
