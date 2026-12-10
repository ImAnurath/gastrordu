import type { Metadata } from 'next'
import { Archivo, Dancing_Script, Source_Serif_4 } from 'next/font/google'
import { draftMode } from 'next/headers'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { getSiteSettings } from '@/lib/cms'
import { toShell } from '@/lib/site'
import '../globals.css'

const archivo = Archivo({ subsets: ['latin-ext'], weight: ['400','500','600','700','800','900'], variable: '--font-archivo' })
const dancing = Dancing_Script({ subsets: ['latin-ext'], weight: ['600','700'], variable: '--font-dancing' })
const sourceSerif = Source_Serif_4({ subsets: ['latin-ext'], weight: ['400','500','600'], variable: '--font-source-serif' })

export async function generateMetadata(): Promise<Metadata> {
  const { header } = toShell(await getSiteSettings())
  const server = process.env.NEXT_PUBLIC_SERVER_URL
  return {
    // resolves relative media URLs in openGraph images
    ...(server ? { metadataBase: new URL(server) } : {}),
    title: { default: header.siteName, template: `%s | ${header.siteName}` },
  }
}

/** Shown only to editors who entered preview through /next/preview. */
function PreviewBanner() {
  return (
    <div className="sticky bottom-0 z-[90] bg-coral px-7 py-3 text-center font-heading text-[14px] font-bold text-[#F7F4EA]">
      Önizleme modu: yayınlanmamış taslaklar gösteriliyor.{' '}
      {/* a GET form, not <Link>: a prefetch would hit the exit route and end preview */}
      <form method="GET" action="/next/exit-preview" className="inline">
        <button type="submit" className="cursor-pointer border-none bg-transparent p-0 font-bold text-inherit underline">
          Önizlemeden çık
        </button>
      </form>
    </div>
  )
}

// Root layout of the public site. The admin panel has its own root layout in
// app/(payload), so there is no top-level app/layout.tsx.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [{ header, footer }, draft] = await Promise.all([getSiteSettings().then(toShell), draftMode()])
  return (
    <html lang="tr" className={`${archivo.variable} ${dancing.variable} ${sourceSerif.variable}`}>
      <body className="font-body bg-cream text-navy">
        <Header {...header} />
        <main>{children}</main>
        <Footer {...footer} />
        {draft.isEnabled && <PreviewBanner />}
      </body>
    </html>
  )
}
