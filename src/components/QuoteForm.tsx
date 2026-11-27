'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { submitEnquiry } from '@/app/(frontend)/actions'
import { Icon } from './Icon'
import {
  allowedPhotoTypes,
  maxOriginalPhotoBytes,
  maxPhotoCount,
  maxTotalPhotoBytes,
} from '@/lib/quote-photo-limits'

async function preparePhoto(file: File, budget: number) {
  if (file.size <= budget) return file
  const image = await createImageBitmap(file)
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Image processing is unavailable')
    for (const maxEdge of [1800, 1250, 850]) {
      const ratio = Math.min(1, maxEdge / Math.max(image.width, image.height))
      canvas.width = Math.max(1, Math.round(image.width * ratio))
      canvas.height = Math.max(1, Math.round(image.height * ratio))
      context.drawImage(image, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, 'image/webp', 0.83),
      )
      if (blob && blob.size <= budget && allowedPhotoTypes.includes(blob.type)) {
        const extension =
          blob.type === 'image/webp' ? 'webp' : blob.type === 'image/jpeg' ? 'jpg' : 'png'
        return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.${extension}`, {
          type: blob.type,
        })
      }
    }
    throw new Error('Photos exceed upload limit')
  } finally {
    image.close()
  }
}

export const enquiryAreas = [
  'Garden East',
  'Garden West',
  'Lasbella',
  'DHA / Defence',
  'Clifton',
  'PECHS',
  'Bahadurabad',
  'Gulshan-e-Iqbal',
  'Gulistan-e-Jauhar',
  'North Nazimabad',
  'Nazimabad',
  'North Karachi',
  'New Karachi',
  'Korangi',
  'Landhi',
  'Malir',
  'Saddar',
  'Lyari',
  'Baldia Town',
  'Orangi Town',
  'SITE Area',
  'Shah Faisal Colony',
  'Federal B Area',
]

export function QuoteForm({ whatsapp }: { whatsapp?: string }) {
  const [state, action, pending] = useActionState(submitEnquiry, { success: false, message: '' })
  const [files, setFiles] = useState<File[]>([])
  const [fileError, setFileError] = useState('')
  const [preparingPhotos, setPreparingPhotos] = useState(false)
  const selection = useRef(0)
  useEffect(() => {
    if (state.success)
      window.dispatchEvent(
        new CustomEvent('farooq:enquiry-received', { detail: { enquiryType: state.enquiryType } }),
      )
  }, [state.success, state.enquiryType])
  const error = (key: string) =>
    state.errors?.[key] && (
      <span id={`${key}-error`} className="mt-1.5 block text-xs text-[#ffaaa0]">
        {state.errors[key]}
      </span>
    )
  const input =
    'mt-2 w-full rounded-md border border-[#364330] bg-[#0e160e] px-3.5 py-3 text-[12px] text-[#e6eddf] placeholder:text-[#6c7a62] focus:border-[#c2f25b] focus:outline-none'
  if (state.success)
    return (
      <div role="status" className="rounded-xl border border-[#c2f25b]/30 bg-[#182612] p-8">
        <span className="mb-5 flex size-12 items-center justify-center rounded-full bg-[#c2f25b] text-[#18300b]">
          <Icon name="check" />
        </span>
        <h3 className="text-2xl font-semibold">You’re one step closer.</h3>
        <p className="mt-4 text-sm leading-7 text-[#a2b396]">{state.message}</p>
        {whatsapp && (
          <a
            href={whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 inline-flex items-center gap-3 rounded bg-[#c2f25b] px-5 py-3 text-xs font-bold text-[#18290f]"
          >
            <Icon name="chat" className="size-4" />
            Continue on WhatsApp
          </a>
        )}
      </div>
    )
  return (
    <form
      id="quote"
      action={action}
      className="scroll-mt-8 rounded-xl border border-[#35452c] bg-[#172113] p-6 sm:p-8"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 items-center justify-center rounded-lg bg-[#c2f25b]/10 text-[#c2f25b]">
          <Icon name="camera" />
        </span>
        <div>
          <h3 className="text-[22px] font-semibold tracking-tight">Let’s see what you’ve got.</h3>
          <p className="mt-1 text-[10px] text-[#97a68b]">Send photos for a scrap price estimate.</p>
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="text-[11px] font-medium text-[#c8d3bf]">
          Your name *
          <input
            className={input}
            name="name"
            autoComplete="name"
            placeholder="Full name"
            maxLength={100}
            required
            aria-invalid={!!state.errors?.name}
            aria-describedby={state.errors?.name ? 'name-error' : undefined}
          />
          {error('name')}
        </label>
        <label className="text-[11px] font-medium text-[#c8d3bf]">
          Phone / WhatsApp *
          <input
            className={input}
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="03XX XXXXXXX"
            maxLength={22}
            required
            aria-invalid={!!state.errors?.phone}
            aria-describedby={state.errors?.phone ? 'phone-error' : undefined}
          />
          {error('phone')}
        </label>
        <label className="text-[11px] font-medium text-[#c8d3bf]">
          Material or items *
          <select className={input} name="material" required defaultValue="">
            <option disabled value="">
              Select your material
            </option>
            {[
              'Iron / steel',
              'Copper / cables',
              'Aluminium / brass',
              'Home appliances',
              'Computers / IT',
              'Office furniture',
              'Batteries / UPS',
              'Machinery / industrial',
              'Restaurant equipment',
              'Institutional equipment',
              'Mixed / other',
            ].map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
          {error('material')}
        </label>
        <label className="text-[11px] font-medium text-[#c8d3bf]">
          Karachi area *
          <input
            className={input}
            name="area"
            list="karachi-enquiry-areas"
            placeholder="Choose or type your area"
            required
            maxLength={150}
          />
          <datalist id="karachi-enquiry-areas">
            {enquiryAreas.map((a) => (
              <option key={a} value={a} />
            ))}
          </datalist>
          {error('area')}
        </label>
        <label className="text-[11px] font-medium text-[#c8d3bf]">
          Estimated quantity
          <input
            className={input}
            name="quantity"
            maxLength={100}
            placeholder="e.g. 100 kg / 3 items / not sure"
          />
          {error('quantity')}
        </label>
        <label className="text-[11px] font-medium text-[#c8d3bf]">
          How can we help?
          <select className={input} name="kind" defaultValue="quotation">
            <option value="quotation">I’d like a quotation</option>
            <option value="pickup">Request fast pickup</option>
            <option value="industrial">Industrial / bulk enquiry</option>
          </select>
          {error('kind')}
        </label>
        <div className="sm:col-span-2">
          <label className="relative flex cursor-pointer flex-col items-center justify-center rounded-lg border border-dashed border-[#627b4a] bg-[#101a0e] px-5 py-5 text-center focus-within:ring-2 focus-within:ring-[#c2f25b]">
            <Icon name="upload" className="mb-2 size-5 text-[#c2f25b]" />
            <span className="text-xs font-medium text-[#d7e3cb]">Add your scrap photographs</span>
            <span className="mt-1 text-[10px] text-[#7e9070]">
              Choose up to 4 images · JPG, PNG, WebP · 5 MB each
            </span>
            <input
              type="file"
              name="photos"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="absolute inset-0 cursor-pointer opacity-0"
              aria-label="Upload up to four scrap photographs"
              onChange={async (event) => {
                const field = event.currentTarget
                const current = ++selection.current
                const selected = Array.from(field.files || [])
                if (
                  selected.length > maxPhotoCount ||
                  selected.some(
                    (f) => f.size > maxOriginalPhotoBytes || !allowedPhotoTypes.includes(f.type),
                  )
                ) {
                  setFileError(
                    'Choose up to four JPG, PNG, or WebP files, no larger than 5 MB each.',
                  )
                  field.value = ''
                  setPreparingPhotos(false)
                  setFiles([])
                  return
                }
                setFileError('')
                if (selected.reduce((total, file) => total + file.size, 0) <= maxTotalPhotoBytes) {
                  setPreparingPhotos(false)
                  setFiles(selected)
                  return
                }
                setPreparingPhotos(true)
                setFiles([])
                field.value = ''
                try {
                  const prepared = new DataTransfer()
                  for (const file of selected) {
                    prepared.items.add(
                      await preparePhoto(file, Math.floor(maxTotalPhotoBytes / selected.length)),
                    )
                  }
                  if (current !== selection.current) return
                  field.files = prepared.files
                  setFiles(Array.from(prepared.files))
                } catch {
                  if (current === selection.current) {
                    setFileError(
                      'These photos could not be prepared. Choose smaller files or send them on WhatsApp.',
                    )
                  }
                } finally {
                  if (current === selection.current) setPreparingPhotos(false)
                }
              }}
            />
          </label>
          {preparingPhotos && (
            <p role="status" className="mt-2 text-xs text-[#a8c18f]">
              Preparing your photos for upload…
            </p>
          )}
          {files.length > 0 && (
            <ul className="mt-2 space-y-1 text-[10px] text-[#a8c18f]">
              {files.map((file, i) => (
                <li className="flex items-center gap-2" key={`${file.name}-${i}`}>
                  <Icon name="check" className="size-3" />
                  <span className="truncate">{file.name}</span>
                  <span className="shrink-0 text-[#6f8562]">
                    {(file.size / 1024 / 1024).toFixed(1)} MB
                  </span>
                </li>
              ))}
            </ul>
          )}
          {fileError && (
            <p role="alert" className="mt-2 text-xs text-[#ffaaa0]">
              {fileError}
            </p>
          )}
          {error('photos')}
        </div>
        <label className="text-[11px] font-medium text-[#c8d3bf] sm:col-span-2">
          Anything else?
          <textarea
            className={input}
            name="message"
            rows={2}
            maxLength={2000}
            placeholder="Condition, access, preferred collection time…"
          />
          {error('message')}
        </label>
      </div>
      <label className="hidden" aria-hidden="true">
        Leave blank
        <input name="website" tabIndex={-1} autoComplete="off" />
      </label>
      <label className="mt-4 flex items-start gap-2 text-[10px] leading-5 text-[#96a78a]">
        <input name="consent" type="checkbox" required className="mt-1 accent-[#c2f25b]" />I agree
        to the team contacting me about this enquiry. My details and photographs are private.
      </label>
      {error('consent')}
      {state.message && (
        <p role="alert" className="mt-4 text-xs text-[#ffaaa0]">
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending || preparingPhotos || !!fileError}
        className="mt-5 flex w-full items-center justify-center gap-3 rounded-md bg-[#c2f25b] px-5 py-3.5 text-[12px] font-bold text-[#1b2a10] transition hover:bg-[#d0ff75] disabled:opacity-50"
      >
        {pending ? 'Saving your enquiry…' : 'Get my scrap estimate'}
        <Icon name="northeast" className="size-4" />
      </button>
      <p className="mt-3 text-center text-[9px] leading-5 text-[#74866a]">
        No obligation. Final rate follows inspection, weighing, and agreement.
      </p>
    </form>
  )
}
