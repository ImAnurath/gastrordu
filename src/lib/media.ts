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

export const isVideoMedia = (m: MediaRef): boolean => isMedia(m) && !!m.mimeType?.startsWith('video/')
