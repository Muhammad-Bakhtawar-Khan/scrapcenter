import { siteIndexingEnabled } from './hosting'

export const developerPath = '/developer'
export const developerTitle = 'Website Designed & Developed by MBK Global'
export const developerDescription =
  'Meet Muhammad Bakhtawar Khan, also known as Mr. Bakhtawar, founder of MBK Global and the web and app developer behind the Scrap Center website.'
export const developerPortfolio = 'https://mr-bakhtawar.netlify.app/'
export const developerPortrait = '/images/developer/muhammad-bakhtawar-khan.webp'
export const developerPortraitAlt =
  'Muhammad Bakhtawar Khan seated in a navy outfit in an architectural interior'

const launchPages = new Set([
  'home',
  'about',
  'contact',
  'services',
  'materials',
  'locations',
  'karachi',
  'scrap-rates',
  'household-scrap',
  'commercial-scrap',
  'industrial-scrap',
  'scrap-buying',
  'scrap-collection',
  'scrap-pickup',
  'home-appliance-scrap',
  'metals',
  'iron-scrap',
  'copper-scrap',
  'aluminium-scrap',
  'office-scrap',
  'restaurant-equipment-scrap',
  'institutional-scrap',
  'guides',
  'faq',
  'knowledge-base',
  developerPath.slice(1),
])

export function isPublicIndexable(
  slug: string,
  approved?: boolean | null,
  indexable?: boolean | null,
) {
  return siteIndexingEnabled() && (launchPages.has(slug) || Boolean(approved && indexable))
}
