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

/** A space or a comma ends a URL inside `srcset`. Nothing else is touched, so an encoded URL stays as it is. */
const srcSetURL = (url: string) => url.replace(/[\s,]/g, (ch) => encodeURIComponent(ch))

/** `srcset` from the stored sizes and their real widths; undefined when there is nothing to choose between. */
export const mediaSrcSet = (m: MediaRef): string | undefined => {
  if (!isMedia(m)) return undefined
  const found: { url: string; width: number }[] = []
  const add = (url: string | null | undefined, width: number | null | undefined) => {
    if (url && typeof width === 'number' && width > 0 && !found.some((f) => f.width === width)) found.push({ url, width })
  }
  for (const key of ['thumbnail', 'card', 'hero'] as const) add(m.sizes?.[key]?.url, m.sizes?.[key]?.width)
  // Photos uploaded before `hero` was made for small originals too have none: the original stands in.
  if (!m.sizes?.hero?.url) add(m.url, m.width)
  if (found.length < 2) return undefined
  return found
    .sort((a, b) => a.width - b.width)
    .map((f) => `${srcSetURL(f.url)} ${f.width}w`)
    .join(', ')
}

/**
 * The original's size, for width/height attributes (no layout jump before the photo loads).
 * Payload stores a phone photo's size as the camera wrote it, but turns the resized copies upright:
 * when a copy is tall and the original wide (or the other way round), the sides are swapped.
 */
export const mediaDims = (m: MediaRef): { width: number; height: number } | undefined => {
  if (!isMedia(m)) return undefined
  const { width, height } = m
  if (typeof width !== 'number' || typeof height !== 'number' || width <= 0 || height <= 0) return undefined
  const copy = m.sizes?.card?.width ? m.sizes.card : m.sizes?.thumbnail
  const turned = !!copy?.width && !!copy.height && (copy.width - copy.height) * (width - height) < 0
  return turned ? { width: height, height: width } : { width, height }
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
