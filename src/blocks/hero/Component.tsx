import { ImageLightbox } from '@/components/ImageLightbox'
import { titleWidthEm } from '@/lib/title-fit'
import { isVideoMedia, mediaAlt, mediaDims, mediaPosition, mediaSrcSet, mediaUrl } from '@/lib/media'
import type { BlockOf } from '../types'
import { CmsLink } from '../CmsLink'

// Full literal class names so Tailwind's scanner picks them up.
const ANIM = {
  a04: '[animation:heroIn_.7s_ease_both] [animation-delay:.04s]',
  a12: '[animation:heroIn_.7s_ease_both] [animation-delay:.12s]',
  a20: '[animation:heroIn_.7s_ease_both] [animation-delay:.2s]',
  a30: '[animation:heroIn_.7s_ease_both] [animation-delay:.3s]',
  a40: '[animation:heroIn_.7s_ease_both] [animation-delay:.4s]',
  side: '[animation:heroIn_.8s_ease_both] [animation-delay:.18s]',
} as const

export function HeroBlockComponent({ block }: { block: BlockOf<'hero'> }) {
  const background = block.variant === 'background'
  const isVideo = isVideoMedia(block.media)
  const src = mediaUrl(block.media, 'hero')
  const srcSet = mediaSrcSet(block.media)
  const dims = mediaDims(block.media)
  const alt = mediaAlt(block.media)
  const position = mediaPosition(block.media)
  const badge = block.badge
  const hasBadge = !!(badge?.line1 || badge?.line2 || badge?.line3)
  const lines = (block.title ?? '').split('\n')
  const titleEm = titleWidthEm(lines.join(' '))

  const buttons = (block.buttons ?? []).map((b, i) => (
    <CmsLink
      key={b.id ?? i}
      link={b.link}
      className={
        i === 0 && background
          ? 'rounded-full bg-coral-deep px-8 py-[15px] font-heading text-base font-bold text-cream no-underline transition-transform hover:-translate-y-0.5'
          : `rounded-full border-[1.5px] px-8 py-[15px] font-heading text-base font-bold no-underline transition-transform hover:-translate-y-0.5 ${
              background ? 'border-cream text-cream' : 'border-navy text-navy'
            }`
      }
    />
  ))

  const text = (
    <div className="min-w-0 max-w-[620px] flex-[1_1_460px] [container-type:inline-size]">
      {block.eyebrow && (
        <div className={`mb-[22px] font-heading text-[13px] font-bold tracking-[0.28em] ${background ? 'text-coral' : 'text-coral-deep'} ${ANIM.a04}`}>
          {block.eyebrow}
        </div>
      )}
      <h1
        // never wider than the column where container units exist; the plain clamp is the base
        style={{ '--title-em': titleEm } as React.CSSProperties}
        className={`m-0 font-heading text-[clamp(34px,8.5vw,104px)] supports-[font-size:1cqi]:text-[length:min(clamp(34px,8.5vw,104px),calc(100cqi/var(--title-em)))] font-black leading-[.92] tracking-[-.01em] ${background ? 'text-cream' : 'text-navy'} ${ANIM.a12}`}
      >
        {lines.map((l, i) => (
          <span key={i}>
            {i > 0 && <br />}
            {l}
          </span>
        ))}
      </h1>
      {block.scriptTitle && (
        <div className={`mt-[-4px] font-script text-[clamp(34px,8vw,92px)] font-bold leading-none ${background ? 'text-coral' : 'text-coral-deep'} ${ANIM.a20}`}>
          {block.scriptTitle}
        </div>
      )}
      {block.text && (
        <p className={`mt-[26px] max-w-[520px] font-body text-[clamp(17px,1.7vw,20px)] leading-relaxed ${background ? 'text-cream/90' : 'text-[#3C4A5C]'} ${ANIM.a30}`}>
          {block.text}
        </p>
      )}
      {buttons.length > 0 && <div className={`mt-[34px] flex flex-wrap gap-[14px] ${ANIM.a40}`}>{buttons}</div>}
    </div>
  )

  const badgeEl = hasBadge && (
    <div className="absolute -bottom-[26px] -left-[26px] flex h-[158px] w-[158px] flex-col items-center justify-center rounded-full border-[5px] border-cream bg-coral-deep text-center text-[#F7F4EA] shadow-[0_14px_30px_-10px_rgba(201,85,60,.55)]">
      {badge?.line1 && <div className="font-heading text-[34px] font-black leading-none">{badge.line1}</div>}
      {badge?.line2 && <div className="mt-[5px] font-heading text-[15px] font-bold tracking-[0.14em]">{badge.line2}</div>}
      {badge?.line3 && <div className="font-heading text-[13px] font-semibold tracking-[0.1em]">{badge.line3}</div>}
    </div>
  )

  if (background) {
    return (
      <div className="relative isolate overflow-hidden bg-navy">
        {src && isVideo && (
          <video src={src} autoPlay muted loop playsInline aria-hidden="true" className="absolute inset-0 -z-10 h-full w-full object-cover opacity-50" />
        )}
        {src && !isVideo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={src}
            srcSet={srcSet}
            sizes={srcSet ? '100vw' : undefined}
            {...dims}
            loading="eager"
            fetchPriority="high"
            alt={alt}
            style={position ? { objectPosition: position } : undefined}
            className="absolute inset-0 -z-10 h-full w-full object-cover opacity-50"
          />
        )}
        <div className="relative mx-auto flex max-w-site flex-wrap items-center gap-12 px-7 py-[clamp(64px,10vw,140px)]">
          {text}
          {badgeEl && <div className="relative h-[158px] w-[158px] flex-none">{badgeEl}</div>}
        </div>
      </div>
    )
  }

  return (
    <div className="relative bg-cream">
      <div className="mx-auto flex max-w-site flex-wrap items-center justify-between gap-12 px-7 py-[clamp(40px,7vw,84px)]">
        {text}
        {(src || hasBadge) && (
          <div className={`relative max-w-[520px] flex-[1_1_380px] min-[1441px]:max-w-[760px] ${ANIM.side}`}>
            {src && isVideo && (
              <video src={src} controls muted playsInline className="aspect-[1000/606] w-full rounded-[18px] object-cover shadow-[0_30px_60px_-30px_rgba(22,38,63,.4)]" />
            )}
            {src && !isVideo && (
              <ImageLightbox
                src={mediaUrl(block.media, 'card') ?? src}
                full={src}
                srcSet={srcSet}
                sizes="(min-width: 1441px) 760px, (min-width: 640px) 520px, 92vw"
                {...dims}
                priority
                fill
                alt={alt}
                position={position}
                triggerClassName="group relative block aspect-[1000/606] w-full cursor-zoom-in overflow-hidden rounded-[18px] shadow-[0_30px_60px_-30px_rgba(22,38,63,.4)]"
                imgClassName="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
            )}
            {badgeEl}
          </div>
        )}
      </div>
    </div>
  )
}
