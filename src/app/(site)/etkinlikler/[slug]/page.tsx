import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { ProgramView } from '@/blocks/program/View'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { PageHeader } from '@/components/PageHeader'
import { ShareButtons } from '@/components/ShareButtons'
import { findRedirect, getEventBySlug, getGalleryImages, getSiteSettings, listAllSlugs } from '@/lib/cms'
import { formatDateRangeTR } from '@/lib/format'
import { ogImagePath } from '@/lib/og'
import { PageTransition } from '@/components/PageTransition'
import { docPath } from '@/lib/preview'
import { isDraftRequest, metadataFor, siteDescription } from '@/lib/route-helpers'
import { toShell } from '@/lib/site'
import { siteUrl } from '@/lib/site-url'

type Props = { params: Promise<{ slug: string }> }

// Hourly pass for date-dependent blocks; publishes revalidate immediately.
export const revalidate = 3600
export const dynamicParams = true

export async function generateStaticParams() {
  return (await listAllSlugs('events')).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [event, settings] = await Promise.all([getEventBySlug(slug, { draft: await isDraftRequest() }), getSiteSettings()])
  if (!event) return {}
  return metadataFor(
    event.seo,
    { title: event.title, description: event.summary || siteDescription(toShell(settings).footer.about), image: event.coverImage },
    ogImagePath('etkinlik', event.slug, event.updatedAt),
  )
}

export default async function EventPage({ params }: Props) {
  const { slug } = await params
  const draft = await isDraftRequest()
  const event = await getEventBySlug(slug, { draft })
  if (!event) {
    // An old URL of a renamed doc: 308 to its current one (never in editor previews).
    const to = draft ? null : await findRedirect(docPath('events', slug))
    if (to) permanentRedirect(to)
    notFound()
  }

  const blocks = event.layout ?? []
  const galleryImages = await getGalleryImages(blocks)
  // `/program` redirects to `#program`; skip ours if an editor already used that anchor.
  const anchorTaken = blocks.some((b) => (b as { anchor?: string | null }).anchor === 'program')
  const showProgram = !!event.program?.length && !anchorTaken

  return (
    <PageTransition>
      <PageHeader
        title={event.title}
        subtitle={event.motto}
        meta={[
          `📅 ${formatDateRangeTR(event.startDate, event.endDate)}`,
          event.venue && `📍 ${event.venue}`,
        ]}
        image={event.coverImage}
        imageTransitionName={`event-cover-${event.id}`}
        actions={<ShareButtons url={`${siteUrl()}${docPath('events', event.slug)}`} title={event.title} />}
        crumbs={[{ label: 'Etkinlikler', href: '/etkinlikler' }]}
      />
      <RenderBlocks blocks={blocks.slice(0, 1)} galleryImages={galleryImages} currentEvent={event} />
      {showProgram && (
        <section id="program" aria-label="Program">
          <ProgramView
            title="Program"
            program={event.program}
            event={{ slug: event.slug, title: event.title, venue: event.venue }}
          />
        </section>
      )}
      <RenderBlocks blocks={blocks.slice(1)} galleryImages={galleryImages} currentEvent={event} />
    </PageTransition>
  )
}
