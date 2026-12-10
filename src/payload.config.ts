import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { tr } from '@payloadcms/translations/languages/tr'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { s3Storage } from '@payloadcms/storage-s3'
import { Announcements } from './payload/collections/Announcements'
import { Documents } from './payload/collections/Documents'
import { Events } from './payload/collections/Events'
import { GiProducts } from './payload/collections/GiProducts'
import { News } from './payload/collections/News'
import { Pages } from './payload/collections/Pages'
import { SiteSettings } from './payload/globals/SiteSettings'
import { Media } from './payload/collections/Media'
import { Users } from './payload/collections/Users'
import { requireEnv } from './payload/env'

const generateFileURL = ({ filename, prefix }: { filename: string; prefix?: string }) =>
  `${process.env.R2_PUBLIC_URL}/${prefix ? `${prefix}/` : ''}${filename}`

// Same-site only; local dev (no NEXT_PUBLIC_SERVER_URL) still allows localhost.
const serverOrigins = [new URL(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').origin]

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      beforeDashboard: ['/payload/components/Dashboard#Dashboard'],
    },
    meta: {
      titleSuffix: ' · GastroOrdu Yönetim',
      robots: 'noindex, nofollow',
    },
  },
  graphQL: { disable: true },
  csrf: serverOrigins,
  cors: serverOrigins,
  collections: [Pages, Events, News, Announcements, GiProducts, Media, Documents, Users],
  globals: [SiteSettings],
  plugins: [
    s3Storage({
      enabled: Boolean(process.env.R2_BUCKET),
      clientUploads: true,
      collections: {
        media: { disablePayloadAccessControl: true, generateFileURL },
        documents: { disablePayloadAccessControl: true, generateFileURL },
      },
      bucket: process.env.R2_BUCKET ?? '',
      config: {
        credentials: {
          accessKeyId: process.env.R2_ACCESS_KEY_ID ?? '',
          secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? '',
        },
        region: 'auto',
        endpoint: process.env.R2_ENDPOINT,
        forcePathStyle: true,
      },
    }),
  ],
  editor: lexicalEditor(),
  db: postgresAdapter({
    // Schema changes ship as committed migrations (src/migrations), applied by `npm run ci`
    // during the Vercel build. Never auto-push the schema outside local dev.
    push: process.env.NODE_ENV !== 'production',
    migrationDir: path.resolve(dirname, 'migrations'),
    pool: {
      connectionString: requireEnv('DATABASE_URL'),
    },
  }),
  secret: requireEnv('PAYLOAD_SECRET'),
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL,
  i18n: {
    supportedLanguages: { tr },
    fallbackLanguage: 'tr',
  },
  sharp,
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
