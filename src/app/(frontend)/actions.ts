'use server'

import { headers } from 'next/headers'
import sharp from 'sharp'
import { randomUUID } from 'node:crypto'
import { getPayloadClient } from '@/lib/payload'
import { isContactNumber } from '@/lib/validation'
import {
  allowedPhotoTypes,
  maxOriginalPhotoBytes,
  maxPhotoCount,
  maxTotalPhotoBytes,
} from '@/lib/quote-photo-limits'

export type EnquiryResult = {
  success: boolean
  message: string
  errors?: Record<string, string>
  enquiryType?: string
}

export async function submitEnquiry(
  _previous: EnquiryResult,
  form: FormData,
): Promise<EnquiryResult> {
  const allowed = ['name', 'phone', 'material', 'area', 'quantity', 'message', 'kind'] as const
  const fields = Object.fromEntries(
    allowed.map((key) => [
      key,
      typeof form.get(key) === 'string' ? String(form.get(key)).trim() : '',
    ]),
  ) as Record<(typeof allowed)[number], string>
  const errors: Record<string, string> = {}
  const photos = form
    .getAll('photos')
    .filter((entry): entry is File => entry instanceof File && entry.size > 0)
  if (form.get('website')) return { success: false, message: 'Unable to submit this request.' }
  if (!fields.name || fields.name.length > 100)
    errors.name = 'Enter your name (up to 100 characters).'
  if (!isContactNumber(fields.phone)) errors.phone = 'Enter a valid contact number.'
  if (!fields.material || fields.material.length > 100)
    errors.material = 'Select or describe your material.'
  if (!fields.area || fields.area.length > 150) errors.area = 'Tell us your Karachi area.'
  if (fields.quantity.length > 100) errors.quantity = 'Use up to 100 characters.'
  if (fields.message.length > 2000) errors.message = 'Use up to 2,000 characters.'
  if (!['quotation', 'pickup', 'industrial'].includes(fields.kind))
    errors.kind = 'Choose a valid enquiry type.'
  if (form.get('consent') !== 'on')
    errors.consent = 'Please agree to being contacted about this enquiry.'
  if (
    photos.length > maxPhotoCount ||
    photos.some(
      (file) => file.size > maxOriginalPhotoBytes || !allowedPhotoTypes.includes(file.type),
    )
  )
    errors.photos = 'Attach up to four JPG, PNG, or WebP images, each no larger than 5 MB.'
  else if (photos.reduce((total, file) => total + file.size, 0) > maxTotalPhotoBytes)
    errors.photos = 'Choose smaller photos or share them directly through WhatsApp.'
  if (Object.keys(errors).length)
    return { success: false, message: 'Please check the highlighted fields.', errors }
  const prepared: Buffer[] = []
  try {
    for (const photo of photos) {
      const buffer = Buffer.from(await photo.arrayBuffer())
      const image = sharp(buffer, { limitInputPixels: 25_000_000 })
      const meta = await image.metadata()
      if (!['jpeg', 'png', 'webp'].includes(meta.format || '') || !meta.width || !meta.height)
        throw new Error('Invalid image')
      prepared.push(
        await image
          .rotate()
          .resize({ width: 1800, height: 1800, fit: 'inside', withoutEnlargement: true })
          .webp({ quality: 88 })
          .toBuffer(),
      )
    }
  } catch {
    return {
      success: false,
      message: 'One of the photographs could not be read.',
      errors: { photos: 'Use a valid JPG, PNG, or WebP photograph under 25 megapixels.' },
    }
  }
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  const photoIDs: string[] = []
  try {
    for (const data of prepared) {
      const image = await payload.create({
        collection: 'enquiry-photos',
        overrideAccess: false,
        user,
        context: { enquiryUpload: true },
        data: { alt: 'Private customer-submitted scrap quotation photograph' },
        file: { data, name: `${randomUUID()}.webp`, mimetype: 'image/webp', size: data.length },
      })
      photoIDs.push(image.id)
    }
    await payload.create({
      collection: 'enquiries',
      overrideAccess: false,
      user,
      context: { enquiryUpload: true },
      data: {
        ...fields,
        kind: fields.kind as 'quotation' | 'pickup' | 'industrial',
        photos: photoIDs,
        consent: true,
      },
    })
    return {
      success: true,
      enquiryType: fields.kind,
      message:
        'Your enquiry and photographs have been saved privately for the Farooq team. An estimate is subject to material review; pickup and final payment terms must be agreed before collection.',
    }
  } catch {
    await Promise.allSettled(
      photoIDs.map((id) =>
        payload.delete({
          collection: 'enquiry-photos',
          id,
          overrideAccess: false,
          user,
          context: { enquiryUpload: true, cleanupPhotoIDs: photoIDs },
        }),
      ),
    )
    return {
      success: false,
      message:
        'Your enquiry could not be saved. Please try again or send the photographs directly on WhatsApp.',
    }
  }
}
