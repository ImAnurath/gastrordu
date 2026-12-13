import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import { CmsLink } from '@/blocks/CmsLink'
import { ImageLightbox } from '@/components/ImageLightbox'
import { PageHeader } from '@/components/PageHeader'
import { RichText } from '@/components/RichText'
import { ShareButtons } from '@/components/ShareButtons'
import { findRedirect, getNewsBySlug, getSiteSettings, listAllSlugs } from '@/lib/cms'
import { formatDateTR } from '@/lib/format'
import { mediaAlt, mediaBlur, mediaDims, mediaSrcSet, mediaUrl } from '@/lib/media'
import { docPath } from '@/lib/preview'
import { ogImagePath } from '@/lib/og'
import { PageTransition } from '@/components/PageTransition'
import { isDraftRequest, metadataFor, siteDescription } from '@/lib/route-helpers'
import { toShell } from '@/lib/site'
import { siteUrl } from '@/lib/site-url'
import type { LinkValue } from '@/payload/fields/link'

type Props = { params: Promise<{ slug: string }> }

// Hourly backstop (e.g. a related event renamed); publishes revalidate immediately.
export const revalidate = 3600
export const dynamicParams = true

export async function generateStaticParams() {
  return (await listAllSlugs('news')).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const [item, settings] = await Promise.all([getNewsBySlug(slug, { draft: await isDraftRequest() }), getSiteSettings()])
  if (!item) return {}
  return metadataFor(
    item.seo,
    { title: item.title, description: item.summary || siteDescription(toShell(settings).footer.about), image: item.coverImage },
    ogImagePath('haber', item.slug, item.updatedAt),
  )
}

const PRIMARY =
  'rounded-full bg-coral-deep px-8 py-[15px] font-heading text-base font-bold text-[#F7F4EA] no-underline transition-transform hover:-translate-y-0.5'
const SECONDARY =
  'rounded-full border-[1.5px] border-navy px-8 py-[15px] font-heading text-base font-bold text-navy no-underline transition-transform hover:-translate-y-0.5'

export default async function NewsArticle({ params }: Props) {
  const { slug } = await params
  const draft = await isDraftRequest()
  const item = await getNewsBySlug(slug, { draft })
  if (!item) {
    // An old URL of a renamed doc: 308 to its current one (never in editor previews).
    const to = draft ? null : await findRedirect(docPath('news', slug))
    if (to) permanentRedirect(to)
    notFound()
  }

  const cover = mediaUrl(item.coverImage, 'card')
  const attachment = typeof item.attachment === 'object' && item.attachment?.url ? item.attachment : null
  const related = typeof item.relatedEvent === 'object' && item.relatedEvent?.slug ? item.relatedEvent : null

  return (
    <PageTransition>
      <PageHeader
        title={item.title}
        meta={[formatDateTR(item.date)]}
        crumbs={[{ label: 'Haberler', href: '/haberler' }]}
        actions={<ShareButtons url={`${siteUrl()}${docPath('news', item.slug)}`} title={item.title} />}
      />

      <section className="mx-auto flex max-w-[1440px] flex-wrap items-start gap-[54px] px-7 py-[clamp(56px,7vw,90px)]">
        <div className="max-w-[760px] flex-[1_1_440px]">
          {item.summary && !item.body && <p className="mt-0 font-body text-lg leading-relaxed text-[#3C4A5C]">{item.summary}</p>}
          <RichText data={item.body} />

          <div className="mt-7 flex flex-wrap gap-[14px]">
            <CmsLink link={item.cta as LinkValue} className={PRIMARY} />
            {attachment && (
              <a href={attachment.url!} target="_blank" rel="noopener noreferrer" className={SECONDARY}>
                {attachment.title || attachment.filename} ↓
              </a>
            )}
          </div>

          {related && (
            <p className="mt-8 font-body text-[15.5px] text-[#556578]">
              İlgili etkinlik:{' '}
              <Link href={`/etkinlikler/${related.slug}`} className="font-semibold text-coral-deep">
                {related.title}
              </Link>
            </p>
          )}
        </div>

        {cover && (
          <div className="flex-[1_1_320px]">
            <ImageLightbox
              src={cover}
              full={mediaUrl(item.coverImage, 'hero') ?? cover}
              srcSet={mediaSrcSet(item.coverImage)}
              sizes="(min-width: 520px) 440px, 92vw"
              {...mediaDims(item.coverImage)}
              alt={mediaAlt(item.coverImage)}
              blur={mediaBlur(item.coverImage)}
              transitionName={`news-cover-${item.id}`}
              triggerClassName="group relative block w-full max-w-[440px] cursor-zoom-in overflow-hidden rounded-[18px] shadow-[0_30px_60px_-30px_rgba(22,38,63,.4)]"
              imgClassName="h-auto w-full transition duration-300 group-hover:scale-[1.02]"
            />
          </div>
        )}
      </section>
    </PageTransition>
  )
}
