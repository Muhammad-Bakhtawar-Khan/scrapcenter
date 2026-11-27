import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { s3Storage } from '@payloadcms/storage-s3'
import { buildConfig, type Config } from 'payload'
import { siteURL } from './hosting'

export function configureStandalone(config: Omit<Config, 'db' | 'secret'>) {
  const database = process.env.DATABASE_URL
  const secret = process.env.PAYLOAD_SECRET
  if (!database || !secret || secret.length < 32) {
    throw new Error(
      'Standalone Payload requires DATABASE_URL and a PAYLOAD_SECRET of 32 or more characters.',
    )
  }

  const { S3_BUCKET, S3_REGION, S3_ENDPOINT, S3_ACCESS_KEY_ID, S3_SECRET_ACCESS_KEY } = process.env
  const credentials =
    S3_ACCESS_KEY_ID && S3_SECRET_ACCESS_KEY
      ? { accessKeyId: S3_ACCESS_KEY_ID, secretAccessKey: S3_SECRET_ACCESS_KEY }
      : undefined
  if (Boolean(S3_ACCESS_KEY_ID) !== Boolean(S3_SECRET_ACCESS_KEY)) {
    throw new Error('Set both S3 access keys or use the host’s AWS credential chain.')
  }
  if ((process.env.VERCEL || process.env.NETLIFY || S3_BUCKET) && (!S3_BUCKET || !S3_REGION)) {
    throw new Error('Hosted Payload uploads require S3_BUCKET and S3_REGION. Use a private bucket.')
  }

  return buildConfig({
    ...config,
    serverURL: siteURL(),
    secret,
    editor: lexicalEditor(),
    db: postgresAdapter({
      pool: { connectionString: database, max: 5 },
      idType: 'uuid',
      allowIDOnCreate: true,
      disableCreateDatabase: true,
      push: process.env.PAYLOAD_SCHEMA_PUSH === 'true',
    }),
    admin: { ...config.admin, routes: { ...config.admin?.routes, logout: '/sign-out' } },
    storage: [
      s3Storage({
        enabled: Boolean(S3_BUCKET && S3_REGION),
        bucket: S3_BUCKET || '',
        collections: {
          media: { prefix: 'media' },
          'enquiry-photos': { prefix: 'enquiry-photos' },
        },
        config: {
          region: S3_REGION,
          endpoint: S3_ENDPOINT,
          forcePathStyle: Boolean(S3_ENDPOINT),
          credentials,
        },
      }),
    ],
  })
}
