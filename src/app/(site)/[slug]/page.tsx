import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { PageHeader } from '@/components/PageHeader'
import { findRedirect, getGalleryImages, getPageBySlug, getSiteSettings, listAllSlugs } from '@/lib/cms'
import { PageTransition } from '@/components/PageTransition'
import { docPath } from '@/lib/preview'
import { ogImagePath } from '@/lib/og'
import { isDraftRequest, metadataFor, siteDescription } from '@/lib/route-helpers'
import { toShell } from '@/lib/site'

type Props = { params: Promise<{ slug: string }> }

// Hourly pass for date-dependent blocks; publishes revalidate immediately.
export const revalidate = 3600
// Pages published after the build render on first visit, then stay cached.
export const dynamicParams = true

/** The `home` doc is served at `/`, never at `/home`. */
const HOME = 'home'

export async function generateStaticParams() {
  const slugs = await listAllSlugs('pages')
  return slugs.filter((slug) => slug !== HOME).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  if (slug === HOME) return {}
  const [page, settings] = await Promise.all([getPageBySlug(slug, { draft: await isDraftRequest() }), getSiteSettings()])
  if (!page) return {}
  return metadataFor(
    page.seo,
    { title: page.title, description: page.subtitle || siteDescription(toShell(settings).footer.about), image: page.headerImage },
    ogImagePath('sayfa', page.slug, page.updatedAt),
  )
}

export default async function CmsPage({ params }: Props) {
  const { slug } = await params
  if (slug === HOME) notFound()
  const draft = await isDraftRequest()
  const page = await getPageBySlug(slug, { draft })
  if (!page) {
    // An old URL of a renamed doc: 308 to its current one (never in editor previews).
    const to = draft ? null : await findRedirect(docPath('pages', slug))
    if (to) permanentRedirect(to)
    notFound()
  }

  const blocks = page.layout ?? []
  // A page that opens with a hero already has its own title band.
  const startsWithHero = blocks[0]?.blockType === 'hero'
  const galleryImages = await getGalleryImages(blocks)

  return (
    <PageTransition>
      {!startsWithHero && (
        <PageHeader title={page.title} subtitle={page.subtitle} image={page.headerImage} crumbs={[{ label: page.title }]} />
      )}
      <RenderBlocks blocks={blocks} galleryImages={galleryImages} />
    </PageTransition>
  )
}
