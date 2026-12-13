import Link from 'next/link'
import type { News } from '@/payload-types'
import { formatDateTR } from '@/lib/format'
import { BlurImage } from '@/components/BlurImage'
import { CoverTransition } from '@/components/PageTransition'
import { mediaAlt, mediaBlur, mediaDims, mediaPosition, mediaSrcSet, mediaUrl } from '@/lib/media'

/** `limit` 0/empty = all. Cards without a cover simply omit the image. */
export function NewsListView({
  title,
  news,
  limit,
  showMoreLink,
  morph = false,
  priorityFirst = false,
}: {
  title?: string | null
  news: News[]
  limit?: number | null
  showMoreLink?: boolean | null
  /** Name the covers so they move to the article. Only the archive: on block pages one item can be listed twice. */
  morph?: boolean
  /** The first card is the first thing visitors see: load its photo ahead of the rest. Only the archive. */
  priorityFirst?: boolean
}) {
  const items = limit && limit > 0 ? news.slice(0, limit) : news
  if (items.length === 0) return null
  // No skipped levels: the page title is the h1, the block's own title (if any) the h2.
  const Heading = title ? 'h3' : 'h2'

  return (
    <div className="mx-auto max-w-[1440px] px-7 py-[clamp(56px,7vw,96px)]">
      {title && (
        <h2 className="mb-[34px] mt-0 font-heading text-[clamp(30px,4vw,46px)] font-extrabold leading-[1.05] text-navy">{title}</h2>
      )}
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(300px,100%),1fr))] gap-[22px]">
        {items.map((n, i) => {
          const src = mediaUrl(n.coverImage, 'card')
          return (
            <article
              key={n.id}
              className="overflow-hidden rounded-2xl border border-[#E4DDC9] bg-[#FCFBF6] transition hover:-translate-y-[3px] hover:shadow-[0_18px_34px_-22px_rgba(22,38,63,.45)]"
            >
              {src && (
                <CoverTransition name={morph ? `news-cover-${n.id}` : undefined}>
                  <BlurImage
                    src={src}
                    alt={mediaAlt(n.coverImage)}
                    blur={mediaBlur(n.coverImage)}
                    position={mediaPosition(n.coverImage)}
                    srcSet={mediaSrcSet(n.coverImage)}
                    sizes="(min-width: 1440px) 340px, (min-width: 680px) 45vw, 92vw"
                    {...mediaDims(n.coverImage)}
                    priority={priorityFirst && i === 0}
                    className="aspect-[16/10] w-full"
                    imgClassName="h-full w-full object-cover"
                  />
                </CoverTransition>
              )}
              <div className="px-[26px] py-[24px]">
                <div className="mb-2 font-heading text-[13px] font-bold uppercase tracking-[0.1em] text-blue-deep">
                  {formatDateTR(n.date)}
                </div>
                <Heading className="mb-[10px] mt-0 font-heading text-[clamp(19px,2vw,23px)] font-extrabold leading-tight text-navy">
                  <Link href={`/haberler/${n.slug}`} className="text-navy no-underline hover:text-coral-deep">
                    {n.title}
                  </Link>
                </Heading>
                {n.summary && <p className="mb-4 mt-0 font-body text-[15px] leading-relaxed text-[#556578]">{n.summary}</p>}
                <Link
                  href={`/haberler/${n.slug}`}
                  className="border-b-2 border-coral pb-[3px] font-heading text-[14px] font-bold text-coral-deep no-underline"
                >
                  Devamını Oku →
                </Link>
              </div>
            </article>
          )
        })}
      </div>
      {showMoreLink && (
        <div className="mt-[42px] text-center">
          <Link href="/haberler" className="border-b-2 border-coral pb-[3px] font-heading text-[15px] font-bold text-coral-deep no-underline">
            Tüm haberler →
          </Link>
        </div>
      )}
    </div>
  )
}
