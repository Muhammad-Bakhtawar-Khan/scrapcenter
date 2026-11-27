import { getBusiness, siteURL } from '@/lib/site-content'

export async function BusinessSchema() {
  const business = await getBusiness()
  if (!business?.ownerConfirmed) return null
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LocalBusiness',
        '@id': `${siteURL()}/#business`,
        name: business.name,
        url: siteURL(),
        telephone: business.phone,
        slogan: business.tagline,
        address: {
          '@type': 'PostalAddress',
          streetAddress: business.address?.replace(/, Karachi, Pakistan$/, ''),
          addressLocality: 'Karachi',
          addressRegion: 'Sindh',
          addressCountry: 'PK',
        },
        areaServed: { '@type': 'City', name: 'Karachi' },
        ...(business.hours === 'Monday–Saturday, 8:00 AM–9:00 PM'
          ? {
              openingHoursSpecification: {
                '@type': 'OpeningHoursSpecification',
                dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                opens: '08:00',
                closes: '21:00',
              },
            }
          : {}),
      },
      {
        '@type': 'WebSite',
        '@id': `${siteURL()}/#website`,
        name: 'FAROOQ. Scrap Center · Karachi',
        url: siteURL(),
        publisher: { '@id': `${siteURL()}/#business` },
      },
    ],
  }
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
