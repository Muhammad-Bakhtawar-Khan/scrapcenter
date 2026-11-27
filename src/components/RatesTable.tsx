'use client'

import { useState } from 'react'
import { Icon } from './Icon'
import type { ScrapRate } from '@/payload-types'

export function RatesTable({ rates, whatsapp }: { rates: ScrapRate[]; whatsapp: string }) {
  const [query, setQuery] = useState('')
  const rows = rates.filter((rate) =>
    `${rate.name} ${rate.localName || ''} ${rate.grade || ''}`
      .toLowerCase()
      .includes(query.toLowerCase().trim()),
  )
  return (
    <section>
      <label className="mb-2 block text-[11px] font-medium text-[#a3b497]" htmlFor="rates-search">
        Find a material
      </label>
      <input
        id="rates-search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search iron, loha, copper, tamba, appliances…"
        type="search"
        className="mb-6 w-full rounded-lg border border-[#34442c] bg-[#111a10] px-4 py-3.5 text-sm text-[#e5eddf] placeholder:text-[#6b7c60] focus:border-[#c2f25b] focus:outline-none"
      />
      <div className="overflow-x-auto rounded-xl border border-[#2d3b27]">
        <table className="w-full min-w-[560px] text-left">
          <thead className="bg-[#1a2615] text-[10px] uppercase tracking-[1px] text-[#95aa83]">
            <tr>
              <th className="px-5 py-4">Material</th>
              <th className="px-5 py-4">Rate / unit</th>
              <th className="px-5 py-4">Grade & conditions</th>
              <th className="px-5 py-4">
                <span className="sr-only">Enquire</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#263522]">
            {rows.map((rate) => {
              const verified =
                rate.verified &&
                rate.verifiedAt &&
                typeof rate.price === 'number' &&
                new Date(rate.verifiedAt).toDateString() === new Date().toDateString()
              return (
                <tr key={rate.id} className="bg-[#121b10]">
                  <td className="px-5 py-5">
                    <span className="block text-[13px] font-semibold text-[#e6eddf]">
                      {rate.name}
                    </span>
                    <span className="mt-1 block text-[10px] text-[#7f9470]">{rate.localName}</span>
                  </td>
                  <td className="px-5 py-5 text-[12px] text-[#c2f25b]">
                    {verified ? (
                      <>
                        <span className="block font-semibold">
                          PKR {rate.price?.toLocaleString()} / {rate.unit}
                        </span>
                        <span className="mt-1 block text-[9px] text-[#7e946e]">
                          Verified {new Date(rate.verifiedAt!).toLocaleDateString('en-GB')}
                        </span>
                      </>
                    ) : (
                      <span>Contact us for today’s rate</span>
                    )}
                  </td>
                  <td className="max-w-64 px-5 py-5 text-[10px] leading-5 text-[#8fa180]">
                    {rate.grade || 'Assessed on inspection'}
                    <span className="mt-1 block">{rate.conditions}</span>
                  </td>
                  <td className="px-5 py-5">
                    <a
                      href={`${whatsapp.split('?')[0]}?text=${encodeURIComponent(`Assalam o Alaikum. What is today's rate for ${rate.name}? I can share photos, quantity, condition and my Karachi area.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded border border-[#50663c] px-3 py-2 text-[10px] text-[#c2f25b]"
                    >
                      Ask
                      <Icon name="northeast" className="size-3" />
                    </a>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
        {!rows.length && (
          <p className="p-6 text-sm text-[#9db18d]">
            No matching materials. Try a broader term or ask us on WhatsApp.
          </p>
        )}
      </div>
      <p className="mt-4 text-[10px] leading-6 text-[#7e906e]">
        No verified current rate is displayed as a number until supplied and dated by the business.
        Estimates depend on actual grade, condition, net weight, transport, and agreed terms.
      </p>
    </section>
  )
}
