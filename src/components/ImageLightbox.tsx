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
          <BlurImage src={src} alt={alt} blur={blur} loading="eager" imgClassName={imgClassName} position={position} />
        </button>
      </CoverTransition>
      <Lightbox items={[{ src, alt }]} index={index} onClose={() => setIndex(null)} onIndexChange={setIndex} />
    </>
  )
}
