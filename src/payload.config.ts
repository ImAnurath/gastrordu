import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { tr } from '@payloadcms/translations/languages/tr'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { s3Storage } from '@payloadcms/storage-s3'
import { Documents } from './payload/collections/Documents'
import { Media } from './payload/collections/Media'
import { Users } from './payload/collections/Users'
import { requireEnv } from './payload/env'

const generateFileURL = ({ filename, prefix }: { filename: string; prefix?: string }) =>
  `${process.env.R2_PUBLIC_URL}/${prefix ? `${prefix}/` : ''}${filename}`

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ' · GastroOrdu Yönetim',
    },
  },
  collections: [Users, Media, Documents],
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
