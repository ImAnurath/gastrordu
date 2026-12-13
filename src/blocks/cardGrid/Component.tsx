import { mediaAlt, mediaDims, mediaPosition, mediaSrcSet, mediaUrl } from '@/lib/media'
import type { BlockOf } from '../types'
import { CmsLink, hasLink } from '../CmsLink'

const IMAGE_SIZES = '(min-width: 1440px) 270px, (min-width: 820px) 28vw, (min-width: 560px) 45vw, 92vw'

const CARD =
  'overflow-hidden rounded-2xl border border-[#E4DDC9] bg-[#FCFBF6] transition hover:-translate-y-[5px] hover:shadow-[0_18px_34px_-22px_rgba(22,38,63,.45)]'

export function CardGridBlockComponent({ block }: { block: BlockOf<'cardGrid'> }) {
  const cards = block.cards ?? []
  const withImage = block.style === 'image'
  if (cards.length === 0 && !block.title) return null

  return (
    <div className="mx-auto max-w-[1440px] px-7 py-[clamp(56px,7vw,96px)]">
      {(block.eyebrow || block.title || block.intro) && (
        <div className="mx-auto mb-[50px] max-w-[680px] text-center">
          {block.eyebrow && (
            <div className="mb-[14px] font-heading text-[13px] font-bold tracking-[0.24em] text-coral-deep">{block.eyebrow}</div>
          )}
          {block.title && (
            <h2 className="mb-4 mt-0 font-heading text-[clamp(30px,4vw,46px)] font-extrabold leading-[1.05] text-navy">{block.title}</h2>
          )}
          {block.intro && <p className="m-0 font-body text-lg leading-relaxed text-[#556578]">{block.intro}</p>}
        </div>
      )}

      <div
        className={
          withImage
            ? 'grid grid-cols-[repeat(auto-fill,minmax(min(240px,100%),1fr))] gap-[22px]'
            : 'grid grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] gap-[18px]'
        }
      >
        {cards.map((c, i) => {
          const src = withImage ? mediaUrl(c.image, 'card') : null
          const srcSet = withImage ? mediaSrcSet(c.image) : undefined
          const body = withImage ? (
            <>
              {src && (
                <div className="relative aspect-[4/3] w-full bg-[#E7E1D2]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={src}
                    srcSet={srcSet}
                    sizes={srcSet ? IMAGE_SIZES : undefined}
                    {...mediaDims(c.image)}
                    alt={mediaAlt(c.image)}
                    loading="lazy"
                    style={{ objectPosition: mediaPosition(c.image) }}
                    className="h-full w-full object-cover" />
                  {c.tag && (
                    <span className="absolute left-3 top-3 rounded-full bg-coral-deep px-[11px] py-[6px] font-heading text-[11px] font-bold tracking-[0.06em] text-[#F7F4EA]">
                      {c.tag}
                    </span>
                  )}
                </div>
              )}
              <div className="px-5 pb-[22px] pt-[18px]">
                {!src && c.tag && (
                  <span className="mb-3 inline-block rounded-full bg-coral-deep px-[11px] py-[6px] font-heading text-[11px] font-bold tracking-[0.06em] text-[#F7F4EA]">
                    {c.tag}
                  </span>
                )}
                <div className="font-heading text-[19px] font-extrabold text-navy">{c.title}</div>
                {c.text && <div className="mt-[7px] font-body text-[14.5px] leading-[1.5] text-[#556578]">{c.text}</div>}
              </div>
            </>
          ) : (
            <div className="flex flex-col gap-[14px] p-[28px]">
              <div className="font-heading text-[30px] font-black leading-none text-[#978A66]">{String(i + 1).padStart(2, '0')}</div>
              <div className="font-heading text-[19px] font-bold leading-tight text-navy">{c.title}</div>
              {c.text && <div className="font-body text-[15px] leading-snug text-[#556578]">{c.text}</div>}
              <CmsLink link={c.link} className="font-heading text-[14px] font-bold text-coral-deep no-underline" />
            </div>
          )
          return (
            <div
              key={c.id ?? i}
              className={`${CARD} ${withImage ? '[animation:revealUp_both] [animation-timeline:view()] [animation-range:entry_0%_cover_26%]' : ''}`}
            >
              {body}
              {withImage && (
                <div className="px-5 pb-[22px]">
                  <CmsLink link={c.link} className="font-heading text-[14px] font-bold text-coral-deep no-underline" />
                </div>
              )}
            </div>
          )
        })}
      </div>

      {hasLink(block.footerLink) && (
        <div className="mt-[42px] text-center">
          <CmsLink
            link={block.footerLink}
            className="border-b-2 border-coral pb-[3px] font-heading text-[15px] font-bold text-coral-deep no-underline"
          />
        </div>
      )}
    </div>
  )
}
