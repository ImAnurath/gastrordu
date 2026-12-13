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
import { ErrorReports } from './payload/collections/ErrorReports'
import { Events } from './payload/collections/Events'
import { GiProducts } from './payload/collections/GiProducts'
import { News } from './payload/collections/News'
import { Pages } from './payload/collections/Pages'
import { Redirects } from './payload/collections/Redirects'
import { SiteSettings } from './payload/globals/SiteSettings'
import { Media } from './payload/collections/Media'
import { Users } from './payload/collections/Users'
import { requireEnv, shouldPushSchema } from './payload/env'
import { trOverrides } from './payload/i18n'
import { publicFileURL } from './payload/publicFileURL'
import { MAX_BYTES } from './payload/validation/uploads'

const isProd = process.env.NODE_ENV === 'production'

// Same-site only. Production must know its origin (CSRF/CORS depend on it); only local
// dev/test falls back to localhost.
const serverUrl = isProd ? requireEnv('NEXT_PUBLIC_SERVER_URL') : process.env.NEXT_PUBLIC_SERVER_URL
const serverOrigins = [new URL(serverUrl || 'http://localhost:3000').origin]

// Not fatal at build time, but uploads would go to ephemeral local disk: make it loud.
if (isProd && !process.env.R2_BUCKET) {
  console.warn('[payload] R2_BUCKET is not set: uploads will use local disk, which is not persistent in production.')
}

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    // The brand colours (custom.scss) are only defined for the light theme; a dark
    // system setting must not turn the login page dark.
    theme: 'light',
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      beforeDashboard: ['/payload/components/Dashboard#Dashboard'],
      beforeLogin: ['/payload/components/brand/BeforeLogin#BeforeLogin'],
      graphics: {
        Logo: '/payload/components/brand/Logo#Logo',
        Icon: '/payload/components/brand/Icon#Icon',
      },
    },
    meta: {
      titleSuffix: ' · GastroOrdu Yönetim',
      robots: 'noindex, nofollow',
    },
  },
  graphQL: { disable: true },
  csrf: serverOrigins,
  cors: serverOrigins,
  collections: [Pages, Events, News, Announcements, GiProducts, Media, Documents, Users, Redirects, ErrorReports],
  globals: [SiteSettings],
  plugins: [
    s3Storage({
      enabled: Boolean(process.env.R2_BUCKET),
      // The plugin's own columns must exist without R2 too: migrations are generated locally.
      alwaysInsertFields: true,
      clientUploads: true,
      collections: {
        media: { disablePayloadAccessControl: true, generateFileURL: publicFileURL },
        documents: { disablePayloadAccessControl: true, generateFileURL: publicFileURL },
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
    push: shouldPushSchema(process.env),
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
    translations: { tr: trOverrides },
  },
  sharp,
  // Server-side ceiling for every upload path. Also read by @payloadcms/storage-s3's
  // generateSignedURL, which only signs Content-Length for R2 client uploads when set.
  // Equals the largest per-type cap (video); smaller caps stay in validation/uploads.ts.
  upload: { limits: { fileSize: MAX_BYTES.video } },
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
})
