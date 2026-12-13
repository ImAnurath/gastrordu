import type { Metadata } from 'next'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { getGalleryImages, getPageBySlug } from '@/lib/cms'
import { PageTransition } from '@/components/PageTransition'
import { ogImagePath } from '@/lib/og'
import { isDraftRequest, metadataFor } from '@/lib/route-helpers'

// On-publish revalidation keeps this fresh; the hourly pass moves date-dependent
// blocks (upcoming events, announcement deadlines) along even when nobody publishes.
export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug('home', { draft: await isDraftRequest() })
  if (!page) return {}
  const meta = metadataFor(page.seo, { title: page.title }, ogImagePath('site', undefined, page.updatedAt))
  // Without SEO fields the home page keeps the site-wide titles; only the share image is its own.
  if (!page.seo?.title && !page.seo?.description) return { openGraph: { images: meta.openGraph?.images }, twitter: meta.twitter }
  // The home page keeps the bare site name unless the editor set an SEO title.
  return page.seo?.title ? { ...meta, title: { absolute: page.seo.title } } : { ...meta, title: undefined }
}

export default async function Home() {
  const page = await getPageBySlug('home', { draft: await isDraftRequest() })

  if (!page) {
    return (
      <PageTransition>
        <section className="mx-auto max-w-[1440px] px-7 py-[clamp(72px,10vw,140px)] text-center">
          <h1 className="m-0 font-heading text-[clamp(30px,4vw,46px)] font-extrabold text-navy">Sitemiz hazırlanıyor</h1>
          <p className="mx-auto mt-4 max-w-[560px] font-body text-lg text-[#5A6B7E]">
            Ana sayfa içeriği yakında burada olacak. Lütfen kısa bir süre sonra tekrar ziyaret edin.
          </p>
        </section>
      </PageTransition>
    )
  }

  const galleryImages = await getGalleryImages(page.layout)
  return (
    <PageTransition>
      <RenderBlocks blocks={page.layout} galleryImages={galleryImages} />
    </PageTransition>
  )
}
