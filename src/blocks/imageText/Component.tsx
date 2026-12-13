import { RichText } from '@/components/RichText'
import { mediaAlt, mediaDims, mediaPosition, mediaSrcSet, mediaUrl } from '@/lib/media'
import type { BlockOf } from '../types'
import { CmsLink } from '../CmsLink'

export function ImageTextBlockComponent({ block }: { block: BlockOf<'imageText'> }) {
  const src = mediaUrl(block.image, 'card')
  const srcSet = mediaSrcSet(block.image)
  const sand = block.background === 'sand'
  return (
    <div className={sand ? 'border-y border-[#DED6C0] bg-[#ECE6D6]' : 'bg-cream'}>
      <div
        className={`mx-auto flex max-w-[1440px] flex-wrap items-center gap-[54px] px-7 py-[clamp(56px,7vw,96px)] ${
          block.imagePosition === 'left' ? 'flex-row-reverse' : ''
        }`}
      >
        <div className="flex-[1_1_420px] [animation:revealUp_both] [animation-timeline:view()] [animation-range:entry_0%_cover_30%]">
          {block.eyebrow && (
            <div className="mb-4 font-heading text-[13px] font-bold tracking-[0.24em] text-coral-deep">{block.eyebrow}</div>
          )}
          {block.title && (
            <h2 className="mb-[22px] mt-0 font-heading text-[clamp(30px,4vw,46px)] font-extrabold leading-[1.05] text-navy">
              {block.title}
            </h2>
          )}
          <RichText data={block.content} />
          <CmsLink
            link={block.link}
            className="mt-[26px] inline-block border-b-2 border-coral pb-[3px] font-heading text-[15px] font-bold text-coral-deep no-underline"
          />
        </div>
        {src && (
          <div className="flex-[1_1_360px] [animation:revealUp_both] [animation-timeline:view()] [animation-range:entry_0%_cover_30%]">
            <div className="relative aspect-square w-full overflow-hidden rounded-[18px] bg-[#E7E1D2]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                srcSet={srcSet}
                sizes={srcSet ? '(min-width: 1440px) 640px, (min-width: 890px) 45vw, 92vw' : undefined}
                {...mediaDims(block.image)}
                alt={mediaAlt(block.image)}
                loading="lazy"
                style={{ objectPosition: mediaPosition(block.image) }}
                className="h-full w-full object-cover" />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
