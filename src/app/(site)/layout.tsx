import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { ExitPreviewForm } from '@/components/ExitPreviewForm'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { OfflineBanner } from '@/components/OfflineBanner'
import { ServiceWorker } from '@/components/ServiceWorker'
import { getSiteSettings } from '@/lib/cms'
import { siteDescription } from '@/lib/route-helpers'
import { toShell } from '@/lib/site'
import { fontVariables } from '../fonts'
import '../globals.css'

export async function generateMetadata(): Promise<Metadata> {
  const { header, footer } = toShell(await getSiteSettings())
  const server = process.env.NEXT_PUBLIC_SERVER_URL
  return {
    // resolves relative media URLs in openGraph images
    ...(server ? { metadataBase: new URL(server) } : {}),
    title: { default: header.siteName, template: `%s | ${header.siteName}` },
    // The default for every page. Only an explicit `description` key replaces it, even an undefined one,
    // so pages that set the key fall back to siteDescription themselves.
    description: siteDescription(footer.about),
    // default for list pages; docs with their own image override it
    openGraph: { images: [{ url: '/og/site' }] },
    twitter: { card: 'summary_large_image' },
  }
}

/** Shown only to editors who entered preview through /next/preview. */
function PreviewBanner() {
  return (
    <div className="sticky bottom-0 z-[90] bg-coral-deep px-7 py-3 text-center font-heading text-[14px] font-bold text-[#F7F4EA]">
      Önizleme modu: yayınlanmamış taslaklar gösteriliyor.{' '}
      <ExitPreviewForm />
    </div>
  )
}

// Root layout of the public site. The admin panel has its own root layout in
// app/(payload), so there is no top-level app/layout.tsx.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const [{ header, footer }, draft] = await Promise.all([getSiteSettings().then(toShell), draftMode()])
  return (
    <html lang="tr" className={fontVariables} data-scroll-behavior="smooth">
      <body className="font-body bg-cream text-navy">
        <OfflineBanner />
        <Header {...header} />
        <main>{children}</main>
        <Footer {...footer} />
        {draft.isEnabled && <PreviewBanner />}
        <ServiceWorker />
      </body>
    </html>
  )
}
