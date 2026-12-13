'use client' // Error boundaries must be Client Components

import SiteError from './(site)/error'
import { fontVariables } from './fonts'
import './globals.css'

/**
 * Last-resort fallback when a root layout itself throws (e.g. site settings cannot be
 * read because the database is unreachable). Replaces the layout, so it renders its
 * own document; the content is the same Turkish error UI as (site)/error.tsx.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="tr" className={fontVariables} data-scroll-behavior="smooth">
      <body className="font-body bg-cream text-navy">
        <title>Bir sorun oluştu</title>
        <main>
          <SiteError error={error} retry={retry} />
        </main>
      </body>
    </html>
  )
}
