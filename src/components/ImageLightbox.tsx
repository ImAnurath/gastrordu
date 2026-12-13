'use client'

import { useState } from 'react'
import { BlurImage } from './BlurImage'
import { Lightbox } from './Lightbox'
import { CoverTransition } from './PageTransition'

/**
 * Renders an image inside a clickable trigger; clicking opens the full image in
 * a dismissible overlay (backdrop click, Escape, or the close button all close it).
 */
export function ImageLightbox({
  src,
  alt,
  triggerClassName,
  imgClassName,
  blur,
  position,
  transitionName,
  full,
  srcSet,
  sizes,
  width,
  height,
  priority,
  fill = false,
}: {
  src: string
  alt: string
  triggerClassName?: string
  imgClassName?: string
  blur?: string
  /** Crops the thumbnail only; the overlay shows the whole photo. */
  position?: string
  /** View-transition name for the photo frame (the button), shared with a list card. */
  transitionName?: string
  /** The image shown in the dialog (larger than `src`); defaults to `src`. */
  full?: string
  srcSet?: string
  sizes?: string
  width?: number
  height?: number
  /** The photo on the first screen: load it now. Otherwise it is lazy. */
  priority?: boolean
  /** The trigger has a fixed shape: the photo fills it and is cropped around `position`. */
  fill?: boolean
}) {
  const [index, setIndex] = useState<number | null>(null)

  return (
    <>
      <CoverTransition name={transitionName}>
        <button
          type="button"
          onClick={(e) => {
            // Safari does not focus a clicked button; the lightbox hands focus back to it on close.
            e.currentTarget.focus()
            setIndex(0)
          }}
          aria-label={alt ? `${alt} — büyütmek için tıklayın` : 'Görseli büyüt'}
          className={triggerClassName}
        >
          <BlurImage
            src={src}
            alt={alt}
            blur={blur}
            className={fill ? 'h-full w-full' : undefined}
            imgClassName={imgClassName}
            position={position}
            srcSet={srcSet}
            sizes={sizes}
            width={width}
            height={height}
            priority={priority}
          />
        </button>
      </CoverTransition>
      <Lightbox items={[{ src: full ?? src, alt }]} index={index} onClose={() => setIndex(null)} onIndexChange={setIndex} />
    </>
  )
}
