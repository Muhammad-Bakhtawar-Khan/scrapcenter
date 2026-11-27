import path from 'path'
import type { Config } from 'payload'
import { mcpPlugin } from '@payloadcms/plugin-mcp'
import { en as adminLanguage } from '@payloadcms/translations/languages/en'
import { fileURLToPath } from 'url'
import { Admins } from './collections/Admins'
import { Media } from './collections/Media'
import { Folders } from './collections/Folders'
import { Tags } from './collections/Tags'
import { KnowledgeQuestions } from './collections/KnowledgeQuestions'
import { Content } from './collections/Content'
import { Business } from './collections/Business'
import { Enquiries } from './collections/Enquiries'
import { Opportunities, Research } from './collections/Opportunities'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { ScrapRates, Gallery, Reviews, EnquiryPhotos } from './collections/Quotations'
import { standaloneCMS } from './lib/hosting'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const settings = {
  admin: {
    user: Admins.slug,
    constrainWidth: true,
    dashboard: {
      widgets: [],
      defaultLayout: [
        { widgetSlug: 'activity', width: 'full' },
        { widgetSlug: 'collections', width: 'full' },
      ],
    },
    importMap: {
      baseDir: path.resolve(dirname),
    },
  },
  i18n: {
    fallbackLanguage: 'en',
    supportedLanguages: { en: adminLanguage },
  },
  collections: [
    Admins,
    Media,
    Folders,
    Tags,
    Content,
    Business,
    Enquiries,
    Opportunities,
    Research,
    ScrapRates,
    Gallery,
    Reviews,
    EnquiryPhotos,
    KnowledgeQuestions,
  ],
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  localization: {
    locales: [{ code: 'en', label: 'English' }],
    fallback: true,
    defaultLocale: 'en',
  },
  plugins: [mcpPlugin({}), seoPlugin({ collections: ['content'], uploadsCollection: 'media' })],
} satisfies Omit<Config, 'db' | 'secret'>

export default standaloneCMS()
  ? import('./lib/standalone-payload').then(({ configureStandalone }) =>
      configureStandalone(settings),
    )
  : import('./lib/make-payload').then(({ configureMake }) => configureMake(settings))
