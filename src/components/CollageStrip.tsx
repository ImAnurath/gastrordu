import Link from 'next/link'

export function CollageStrip({
  images,
  labels,
  title = 'Festivalde Neler Var?',
  cta,
}: {
  images: { src: string; srcSet?: string; position?: string; width?: number; height?: number }[]
  labels: string[]
  title?: string
  cta?: { href: string; label: string }
}) {
  const row1 = [...images, ...images]
  const row2 = [...labels, ...labels]

  return (
    <div
      className="overflow-hidden py-[60px]"
      style={{ background: 'radial-gradient(120% 140% at 50% -20%, #1E3A52 0%, #16263F 46%, #101B2E 100%)' }}
    >
      {/* Title */}
      <div className="mx-auto mb-8 flex max-w-[1440px] items-center gap-4 px-7">
        <span className="h-px flex-1 bg-[rgba(244,240,229,.26)]" />
        <h2 className="font-heading text-[clamp(22px,3vw,32px)] font-extrabold text-coral">
          {title}
        </h2>
        <span className="h-px flex-1 bg-[rgba(244,240,229,.26)]" />
      </div>

      {/* ROW 1 — image cards scrolling left, 46s */}
      {images.length > 0 && <div className="relative w-full overflow-hidden" style={{ maskImage: 'linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)', WebkitMaskImage: 'linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)' }}>
        <div
          className="collageTrack flex w-max gap-[18px] px-[9px]"
          style={{ animation: 'marquee 46s linear infinite' }}
        >
          {row1.map(({ src, srcSet, position, width, height }, i) => (
            <div
              key={i}
              className="relative aspect-[4/3] w-[clamp(196px,21vw,250px)] flex-none overflow-hidden rounded-[14px] bg-[#E7E1D2] shadow-[0_16px_30px_-18px_rgba(0,0,0,.6)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                srcSet={srcSet}
                sizes={srcSet ? 'clamp(196px, 21vw, 250px)' : undefined}
                width={width}
                height={height}
                loading="lazy"
                alt=""
                style={position ? { objectPosition: position } : undefined}
                className="h-full w-full object-cover"
              />
              {/* Gradient overlay */}
              <span className="absolute inset-0 bg-gradient-to-b from-transparent from-[38%] to-[rgba(22,38,63,.6)]" />
              {/* Numbered badge */}
              <span className="absolute left-[11px] top-[11px] flex h-[30px] w-[30px] items-center justify-center rounded-[9px] bg-[rgba(22,38,63,.78)] font-heading text-[13px] font-black text-blue backdrop-blur-[2px]">
                {String((i % images.length) + 1).padStart(2, '0')}
              </span>
            </div>
          ))}
        </div>
      </div>}

      {/* ROW 2 — label pills scrolling right (reverse), 52s */}
      {labels.length > 0 && <div className="relative mt-[20px] w-full overflow-hidden" style={{ maskImage: 'linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)', WebkitMaskImage: 'linear-gradient(90deg,transparent,#000 9%,#000 91%,transparent)' }}>
        <div
          className="collageTrack flex w-max gap-[14px] px-[9px]"
          style={{ animation: 'marqueeRev 52s linear infinite' }}
        >
          {row2.map((label, i) => (
            <div
              key={i}
              className="inline-flex flex-none items-center gap-[11px] whitespace-nowrap rounded-full border border-[rgba(72,180,214,.32)] bg-[rgba(244,240,229,.07)] px-5 py-[11px]"
            >
              <span className="flex h-[26px] w-[26px] flex-none items-center justify-center rounded-full bg-coral-deep font-heading text-[12px] font-black text-cream">
                {String((i % labels.length) + 1).padStart(2, '0')}
              </span>
              <span className="font-heading text-[15px] font-semibold tracking-[.02em] text-[#EFF2F7]">
                {label}
              </span>
            </div>
          ))}
        </div>
      </div>}

      {/* CTA */}
      {cta && (
        <div className="mt-[30px] flex justify-center">
          <Link
            href={cta.href}
            className="inline-flex items-center gap-[9px] rounded-full bg-coral-deep px-7 py-[13px] font-heading text-[15px] font-bold text-cream no-underline shadow-[0_10px_22px_-12px_rgba(0,0,0,.55)] transition-transform hover:-translate-y-[2px]"
          >
            {cta.label}
          </Link>
        </div>
      )}
    </div>
  )
}
