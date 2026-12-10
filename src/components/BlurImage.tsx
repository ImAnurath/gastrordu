'use client'

import { useEffect, useRef, useState } from 'react'

/**
 * Image on a blurred placeholder (a tiny inline data URL from the media doc).
 * The <img> fades in once loaded; an image that is already complete at mount
 * (cache, SSR before hydration) starts visible. Reduced motion: no fade.
 */
export function BlurImage({
  src,
  alt,
  blur,
  className,
  imgClassName,
  loading = 'lazy',
}: {
  src: string
  alt: string
  blur?: string | null
  className?: string
  imgClassName?: string
  loading?: 'lazy' | 'eager'
}) {
  const ref = useRef<HTMLImageElement>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (ref.current?.complete) setLoaded(true)
  }, [])

  return (
    <div
      className={className}
      style={blur ? { backgroundImage: `url("${blur}")`, backgroundSize: 'cover', backgroundPosition: 'center' } : undefined}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        ref={ref}
        src={src}
        alt={alt}
        loading={loading}
        onLoad={() => setLoaded(true)}
        className={`${imgClassName ?? ''} transition-opacity duration-500 motion-reduce:transition-none ${
          loaded || !blur ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  )
}
