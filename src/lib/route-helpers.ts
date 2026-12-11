import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { mediaUrl } from '@/lib/media'
import type { Media } from '@/payload-types'

/** True only inside an editor preview session (enabled by /next/preview after auth). */
export const isDraftRequest = async (): Promise<boolean> => (await draftMode()).isEnabled

type Seo = { title?: string | null; description?: string | null; image?: Media | number | null } | null | undefined

/** Metadata from a doc's `seo` group, falling back to its title / summary / image. */
export const metadataFor = (
  seo: Seo,
  fallback: { title: string; description?: string | null; image?: Media | number | null },
  /** Generated share image (see `ogImagePath`), used only when no image was uploaded. */
  generated?: string,
): Metadata => {
  const title = seo?.title || fallback.title
  const description = seo?.description || fallback.description || undefined
  const image = mediaUrl(seo?.image, 'hero') ?? mediaUrl(fallback.image, 'hero') ?? generated
  return {
    title,
    description,
    openGraph: { title, description, ...(image ? { images: [{ url: image }] } : {}) },
    ...(image ? { twitter: { card: 'summary_large_image' as const } } : {}),
  }
}
