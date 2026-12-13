import type { Media } from '@/payload-types'

type MediaRef = Media | number | string | null | undefined
export type MediaSize = 'thumbnail' | 'card' | 'hero'

const isMedia = (m: MediaRef): m is Media => typeof m === 'object' && m !== null

/** URL of a populated media doc (optionally a resized variant); null for ids / missing. */
export const mediaUrl = (m: MediaRef, size?: MediaSize): string | null => {
  if (!isMedia(m)) return null
  const sized = size ? m.sizes?.[size]?.url : null
  return sized || m.url || null
}

export const mediaAlt = (m: MediaRef): string => (isMedia(m) ? (m.alt ?? '') : '')

export const mediaBlur = (m: MediaRef): string | undefined => (isMedia(m) ? (m.blurDataURL ?? undefined) : undefined)

const clamp = (n: number) => Math.min(100, Math.max(0, n))

/** CSS object-position from the editor's focal point; undefined when there is none or it is centred. */
export const mediaPosition = (m: MediaRef): string | undefined => {
  if (!isMedia(m)) return undefined
  const { focalX, focalY } = m
  if (typeof focalX !== 'number' || typeof focalY !== 'number' || !Number.isFinite(focalX) || !Number.isFinite(focalY)) return undefined
  const x = clamp(focalX)
  const y = clamp(focalY)
  return x === 50 && y === 50 ? undefined : `${x}% ${y}%`
}

export const isVideoMedia = (m: MediaRef): boolean => isMedia(m) && !!m.mimeType?.startsWith('video/')
