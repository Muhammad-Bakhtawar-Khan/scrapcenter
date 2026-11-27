import type { CollectionConfig } from 'payload'
import { isContactNumber } from '../lib/validation'

const staff = ({ req }: { req: { user?: unknown } }) => !!req.user
const shortText = (max: number) => (value: unknown) =>
  (typeof value === 'string' && value.trim().length > 0 && value.length <= max) ||
  `Enter between 1 and ${max} characters.`

export const Enquiries: CollectionConfig = {
  slug: 'enquiries',
  admin: {
    useAsTitle: 'name',
    group: 'Operations',
    defaultColumns: ['name', 'kind', 'material', 'area', 'status', 'createdAt'],
  },
  access: { create: () => true, read: staff, update: staff, delete: staff },
  hooks: {
    beforeValidate: [
      ({ data, operation, req }) => {
        if (operation === 'create' && !req.user) {
          data = {
            name: data?.name,
            phone: data?.phone,
            material: data?.material,
            area: data?.area,
            quantity: data?.quantity,
            message: data?.message,
            kind: data?.kind,
            consent: data?.consent,
            photos: req.context.enquiryUpload === true ? data?.photos : [],
            status: 'new',
          }
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'name', type: 'text', required: true, validate: shortText(100) },
    {
      name: 'phone',
      type: 'text',
      required: true,
      validate: (v: unknown) => isContactNumber(v) || 'Enter a valid contact number.',
    },
    { name: 'material', type: 'text', required: true, validate: shortText(100) },
    { name: 'area', type: 'text', required: true, validate: shortText(150) },
    { name: 'quantity', type: 'text', maxLength: 100 },
    { name: 'message', type: 'textarea', maxLength: 2000 },
    {
      name: 'photos',
      type: 'upload',
      relationTo: 'enquiry-photos',
      hasMany: true,
      maxRows: 4,
      access: {
        create: ({ req }) => !!req.user || req.context.enquiryUpload === true,
        update: staff,
      },
      validate: (value: unknown) =>
        !value || (Array.isArray(value) && value.length <= 4) || 'Attach up to four photographs.',
    },
    {
      name: 'kind',
      type: 'select',
      required: true,
      options: ['quotation', 'pickup', 'industrial'],
      defaultValue: 'quotation',
    },
    {
      name: 'consent',
      type: 'checkbox',
      required: true,
      validate: (v: unknown) =>
        v === true || 'Please consent to being contacted about this enquiry.',
    },
    {
      name: 'status',
      type: 'select',
      defaultValue: 'new',
      options: ['new', 'contacted', 'qualified', 'closed'],
      access: { create: staff, update: staff },
    },
    { name: 'staffNotes', type: 'textarea', access: { create: staff, read: staff, update: staff } },
  ],
}
