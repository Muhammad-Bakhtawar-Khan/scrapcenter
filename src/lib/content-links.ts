import type { Content } from '@/payload-types'

// Default link policy only; CMS-curated relationships always take precedence.
const topicClusters = [
  ['copper-scrap', 'electrical-cable-scrap', 'motor-scrap', 'generator-transformer-scrap'],
  ['iron-scrap', 'aluminium-scrap', 'construction-scrap', 'metals', 'bulk-scrap'],
  [
    'household-scrap',
    'home-appliance-scrap',
    'ac-scrap-buyer',
    'refrigerator-scrap',
    'washing-machine-scrap',
    'bungalow-clearance',
  ],
  [
    'commercial-scrap',
    'office-scrap',
    'computer-scrap',
    'electronic-scrap',
    'electronics',
    'batteries',
  ],
  [
    'industrial-scrap',
    'bulk-scrap',
    'machinery-scrap',
    'motor-scrap',
    'generator-transformer-scrap',
  ],
  ['restaurant-equipment-scrap', 'commercial-scrap', 'refrigerator-scrap', 'home-appliance-scrap'],
  [
    'institutional-scrap',
    'school-scrap',
    'hospital-equipment-scrap',
    'office-scrap',
    'computer-scrap',
  ],
  ['scrap-buying', 'scrap-collection', 'scrap-pickup', 'scrap-rates'],
  ['prepare-your-scrap', 'how-scrap-is-priced', 'safe-scrap-collection', 'guides'],
  ['karachi', 'locations', 'scrap-pickup', 'safe-scrap-collection'],
]

export function relatedContentFor(page: Content, pages: Content[]): Content[] {
  const custom = (page.related ?? []).flatMap((item) =>
    typeof item === 'object' && item._status === 'published' ? [item] : [],
  )
  if (custom.length) return custom
  const slugs = [...new Set(topicClusters.filter((group) => group.includes(page.slug)).flat())]
  const clustered = slugs
    .filter((slug) => slug !== page.slug)
    .flatMap((slug) => {
      const target = pages.find((item) => item.slug === slug)
      return target ? [target] : []
    })
    .slice(0, 3)
  if (clustered.length) return clustered

  const peers = pages
    .filter((item) => item.category === page.category && item.slug !== page.slug)
    .sort((a, b) => a.slug.localeCompare(b.slug))
  if (peers.length <= 3) return peers
  const insertion = peers.findIndex((item) => item.slug.localeCompare(page.slug) > 0)
  const start = insertion === -1 ? 0 : insertion
  return Array.from({ length: 3 }, (_, index) => peers[(start + index) % peers.length])
}
