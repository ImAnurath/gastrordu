import Link from 'next/link'
import type { ReactNode } from 'react'
import type { Media } from '@/payload-types'
import { mediaAlt, mediaBlur, mediaDims, mediaSrcSet, mediaUrl } from '@/lib/media'
import { ImageLightbox } from './ImageLightbox'

export type Crumb = { label: string; href?: string }

/** Navy title band shared by CMS pages, events and news (the pre-CMS look). */
export function PageHeader({
  title,
  subtitle,
  meta = [],
  crumbs = [],
  image,
  actions,
  imageTransitionName,
}: {
  title: string
  subtitle?: string | null
  /** Short facts under the title, e.g. dates and venue. */
  meta?: (string | null | undefined | false)[]
  crumbs?: Crumb[]
  image?: Media | number | null
  /** Shown under the meta line, e.g. share buttons. */
  actions?: ReactNode
  /** Shared with the list card's cover so the photo moves between the two pages. */
  imageTransitionName?: string
}) {
  const facts = meta.filter((m): m is string => !!m)
  const src = mediaUrl(image, 'hero')
  return (
    <section className="bg-navy text-[#EDE7D6]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center gap-x-[54px] gap-y-8 px-7 py-[clamp(44px,5vw,68px)]">
        <div className="min-w-0 flex-[1_1_440px]">
          <nav aria-label="Konum" className="mb-[14px] font-heading text-[13px] font-semibold tracking-[0.14em] text-blue">
            <Link href="/" className="text-blue no-underline">
              ANASAYFA
            </Link>
            {crumbs.map((c) => (
              <span key={c.label}>
                {' · '}
                {c.href ? (
                  <Link href={c.href} className="text-blue no-underline">
                    {c.label.toLocaleUpperCase('tr-TR')}
                  </Link>
                ) : (
                  c.label.toLocaleUpperCase('tr-TR')
                )}
              </span>
            ))}
          </nav>
          <h1 className="m-0 max-w-[900px] font-heading text-[clamp(34px,5vw,62px)] font-black leading-[1.02] text-cream">{title}</h1>
          {subtitle && (
            <p className="mb-0 mt-5 max-w-[820px] font-script text-[clamp(24px,3.4vw,38px)] font-semibold leading-tight text-blue">{subtitle}</p>
          )}
          {facts.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 font-heading text-[15px] font-semibold text-[#B8C2D4]">
              {facts.map((f) => (
                <span key={f}>{f}</span>
              ))}
            </div>
          )}
          {actions}
        </div>
        {src && (
          <div className="flex-[0_1_420px]">
            <ImageLightbox
              src={mediaUrl(image, 'card') ?? src}
              full={src}
              srcSet={mediaSrcSet(image)}
              sizes="(min-width: 640px) 420px, 92vw"
              {...mediaDims(image)}
              priority
              alt={mediaAlt(image)}
              blur={mediaBlur(image)}
              triggerClassName="group relative block w-full max-w-[420px] cursor-zoom-in overflow-hidden rounded-[18px] bg-[#E7E1D2] shadow-[0_30px_60px_-30px_rgba(0,0,0,.6)]"
              imgClassName="h-auto w-full transition duration-300 group-hover:scale-[1.02]"
              transitionName={imageTransitionName}
            />
          </div>
        )}
      </div>
    </section>
  )
}
