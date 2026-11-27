import { serveFeed } from '@/lib/sitemap-feed'
export const dynamic = 'force-static'
export async function GET() {
  return serveFeed('published-registry.json')
}
