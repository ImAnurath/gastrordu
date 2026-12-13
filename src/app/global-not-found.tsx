import type { Metadata } from 'next'
import NotFound from './(site)/not-found'
import { fontVariables } from './fonts'
import './globals.css'

// URLs that match no route at all (e.g. /a/b/c). The app has two root layouts
// ((site) and (payload)), so Next renders this full document instead of a layout.
// No header/footer: it bypasses layouts and must not hit the database for bot traffic.
export const metadata: Metadata = {
  title: 'Sayfa bulunamadı',
  robots: { index: false, follow: false },
}

export default function GlobalNotFound() {
  return (
    <html lang="tr" className={fontVariables} data-scroll-behavior="smooth">
      <body className="font-body bg-cream text-navy">
        <main>
          <NotFound />
        </main>
      </body>
    </html>
  )
}
