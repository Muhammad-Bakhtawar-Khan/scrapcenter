import type { Business } from '@/payload-types'

export function contactFor(
  business: Business | null | undefined,
  message = 'Assalam o Alaikum. I would like a scrap quotation. I can share photographs, quantity, and my Karachi area.',
) {
  const phone = business?.ownerConfirmed ? business.phone : null
  const whatsapp = business?.ownerConfirmed ? business.whatsapp : null
  return {
    phone: phone ? `tel:${phone}` : '/contact',
    whatsapp: whatsapp
      ? `https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`
      : '/contact',
    display: business?.displayPhone || phone || 'Contact our team',
    directions:
      business?.directionsURL ||
      `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(business?.address || 'Garden East, Karachi')}`,
  }
}
