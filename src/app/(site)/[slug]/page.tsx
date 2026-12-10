import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { PageHeader } from '@/components/PageHeader'
import { getGalleryImages, getPageBySlug, listAllSlugs } from '@/lib/cms'
import { isDraftRequest, metadataFor } from '@/lib/route-helpers'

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
  const page = await getPageBySlug(slug, { draft: await isDraftRequest() })
  if (!page) return {}
  return metadataFor(page.seo, { title: page.title, description: page.subtitle, image: page.headerImage })
}

export default async function CmsPage({ params }: Props) {
  const { slug } = await params
  if (slug === HOME) notFound()
  const page = await getPageBySlug(slug, { draft: await isDraftRequest() })
  if (!page) notFound()

  const blocks = page.layout ?? []
  // A page that opens with a hero already has its own title band.
  const startsWithHero = blocks[0]?.blockType === 'hero'
  const galleryImages = await getGalleryImages(blocks)

  return (
    <>
      {!startsWithHero && (
        <PageHeader title={page.title} subtitle={page.subtitle} image={page.headerImage} crumbs={[{ label: page.title }]} />
      )}
      <RenderBlocks blocks={blocks} galleryImages={galleryImages} />
    </>
  )
}
