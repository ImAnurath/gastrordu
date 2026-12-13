/**
 * Image on a blurred placeholder (a tiny inline data URL from the media doc).
 * The blur is the wrapper's background; the <img> is always fully opaque, so it is
 * visible in the server HTML (LCP, no-JS) and simply paints over the blur as it loads.
 * The wrapper is a <span> (block) so it is valid inside a <button>.
 * The tiny image is upscaled, so a ::before layer inherits it and blurs it with CSS
 * (slightly enlarged and clipped, so the blurred edges never show). No JS needed.
 */
const BLUR_LAYER =
  "relative overflow-hidden before:absolute before:inset-0 before:scale-110 before:blur-xl before:content-[''] before:[background:inherit]"

export function BlurImage({
  src,
  alt,
  blur,
  className,
  imgClassName,
  loading = 'lazy',
  position,
}: {
  src: string
  alt: string
  blur?: string | null
  className?: string
  imgClassName?: string
  loading?: 'lazy' | 'eager'
  /** CSS object-position (the editor's focal point) for the photo and its blur. */
  position?: string
}) {
  return (
    <span
      className={`block ${blur ? BLUR_LAYER : ''} ${className ?? ''}`}
      style={blur ? { backgroundImage: `url("${blur}")`, backgroundSize: 'cover', backgroundPosition: position ?? 'center' } : undefined}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        loading={loading}
        style={position ? { objectPosition: position } : undefined}
        className={blur ? `relative ${imgClassName ?? ''}` : imgClassName}
      />
    </span>
  )
}
