'use client'

import { useEffect } from 'react'

type TrackingWindow = Window & {
  gtag?: (command: string, event: string, params: Record<string, string>) => void
}

// Sends no name, phone, address, material description, or other form contents.
export function LeadEvents() {
  useEffect(() => {
    const track = (event: string, params: Record<string, string>) => {
      ;(window as TrackingWindow).gtag?.('event', event, {
        ...params,
        page_path: window.location.pathname,
      })
    }
    const click = (event: MouseEvent) => {
      const anchor = (event.target as Element)?.closest?.('a[href]')
      const href = anchor?.getAttribute('href') || ''
      if (href.startsWith('tel:')) track('contact_click', { contact_method: 'phone' })
      if (href.startsWith('https://wa.me/')) track('contact_click', { contact_method: 'whatsapp' })
    }
    const lead = (event: Event) => {
      const type = (event as CustomEvent).detail?.enquiryType
      if (['quotation', 'pickup', 'industrial'].includes(type)) {
        track('generate_lead', { enquiry_type: type })
      }
    }
    document.addEventListener('click', click)
    window.addEventListener('farooq:enquiry-received', lead)
    return () => {
      document.removeEventListener('click', click)
      window.removeEventListener('farooq:enquiry-received', lead)
    }
  }, [])
  return null
}
