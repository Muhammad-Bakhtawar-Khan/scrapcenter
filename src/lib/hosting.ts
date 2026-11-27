export function standaloneCMS() {
  return (
    process.env.SCRAPCENTER_CMS === 'standalone' ||
    process.env.VERCEL === '1' ||
    process.env.NETLIFY === 'true'
  )
}

export function siteURL() {
  const host = process.env.VERCEL_PROJECT_PRODUCTION_URL
  const url = new URL(
    process.env.SITE_URL ||
      process.env.NEXT_PUBLIC_SITE_URL ||
      (host && `https://${host}`) ||
      process.env.URL ||
      process.env.FIGMA_PUBLIC_URL ||
      'http://localhost:3000',
  )
  if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
    throw new Error('SITE_URL must be a public HTTP(S) origin.')
  }
  return url.origin
}

export function siteIndexingEnabled() {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== 'production') return false
  if (process.env.CONTEXT && process.env.CONTEXT !== 'production') return false
  return process.env.SITE_INDEXING === 'true' && siteURL().startsWith('https://')
}
