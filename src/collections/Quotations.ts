import type { CollectionConfig } from 'payload'
import { invalidateContent } from './Content'

const staff = ({ req }: { req: { user?: unknown } }) => !!req.user
const editorialHooks: CollectionConfig['hooks'] = {
  afterChange: [
    ({ doc }) => {
      invalidateContent()
      return doc
    },
  ],
  afterDelete: [
    ({ doc }) => {
      invalidateContent()
      return doc
    },
  ],
}

export const ScrapRates: CollectionConfig = {
  slug: 'scrap-rates',
  admin: {
    useAsTitle: 'name',
    group: 'Website',
    defaultColumns: ['name', 'price', 'unit', 'verified', 'verifiedAt'],
  },
  access: { read: () => true, create: staff, update: staff, delete: staff },
  hooks: editorialHooks,
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'name' },
    { name: 'localName', type: 'text' },
    {
      name: 'material',
      type: 'relationship',
      relationTo: 'content',
      filterOptions: { category: { equals: 'material' } },
    },
    { name: 'price', type: 'number', min: 0 },
    { name: 'unit', type: 'select', options: ['kg', 'item', 'lot'], defaultValue: 'kg' },
    { name: 'grade', type: 'text' },
    { name: 'conditions', type: 'textarea' },
    { name: 'verified', type: 'checkbox', defaultValue: false },
    { name: 'verifiedAt', type: 'date' },
  ],
}

export const Gallery: CollectionConfig = {
  slug: 'gallery',
  admin: { useAsTitle: 'title', group: 'Website' },
  versions: { drafts: true },
  access: {
    read: ({ req }) =>
      req.user ? true : { _status: { equals: 'published' }, permissionConfirmed: { equals: true } },
    create: staff,
    update: staff,
    delete: staff,
  },
  hooks: editorialHooks,
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'slug', type: 'slug', useAsSlug: 'title' },
    { name: 'image', type: 'upload', relationTo: 'media', required: true },
    {
      name: 'category',
      type: 'select',
      options: ['materials', 'appliances', 'commercial', 'industrial', 'brand'],
      required: true,
    },
    { name: 'caption', type: 'textarea' },
    {
      name: 'imageKind',
      type: 'select',
      options: ['promotional-illustration', 'business-photograph'],
      defaultValue: 'promotional-illustration',
    },
    { name: 'permissionConfirmed', type: 'checkbox', defaultValue: false },
    { name: 'sourceURL', type: 'text' },
  ],
}

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  admin: { useAsTitle: 'customer', group: 'Website' },
  versions: { drafts: true },
  access: {
    read: ({ req }) =>
      req.user ? true : { _status: { equals: 'published' }, permissionGranted: { equals: true } },
    create: staff,
    update: staff,
    delete: staff,
  },
  hooks: editorialHooks,
  fields: [
    { name: 'customer', type: 'text', required: true },
    { name: 'body', type: 'textarea', required: true },
    { name: 'sourceURL', type: 'text' },
    { name: 'reviewDate', type: 'date' },
    { name: 'permissionGranted', type: 'checkbox', defaultValue: false },
  ],
}

export const EnquiryPhotos: CollectionConfig = {
  slug: 'enquiry-photos',
  admin: { useAsTitle: 'alt', group: 'Operations' },
  access: {
    create: ({ req }) => !!req.user || req.context.enquiryUpload === true,
    read: staff,
    update: staff,
    delete: ({ req, id }) =>
      !!req.user ||
      (req.context.enquiryUpload === true &&
        Array.isArray(req.context.cleanupPhotoIDs) &&
        req.context.cleanupPhotoIDs.includes(id)),
  },
  upload: {
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'private, no-store')
      return headers
    },
  },
  fields: [{ name: 'alt', type: 'text', required: true, maxLength: 200 }],
}
