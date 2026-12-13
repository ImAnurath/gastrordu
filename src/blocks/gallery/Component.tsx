import { Gallery, type GalleryEntry } from '@/components/Gallery'
import { mediaAlt, mediaDims, mediaPosition, mediaSrcSet, mediaUrl } from '@/lib/media'
import type { Media } from '@/payload-types'
import type { BlockOf } from '../types'

/**
 * `images` overrides the block's own images: Task 7's data layer resolves
 * `source: 'category'` galleries and passes the result in.
 */
export function GalleryBlockComponent({ block, images }: { block: BlockOf<'gallery'>; images?: Media[] }) {
  const source: unknown[] = images ?? (block.source === 'category' ? [] : (block.images ?? []))
  const items: GalleryEntry[] = []
  for (const m of source as (Media | number | string | null)[]) {
    const src = mediaUrl(m, 'card')
    if (!src || typeof m !== 'object' || m === null) continue
    items.push({
      id: String(m.id),
      image: src,
      srcSet: mediaSrcSet(m),
      ...mediaDims(m),
      full: mediaUrl(m, 'hero') ?? src,
      caption: m.caption || mediaAlt(m),
      category: m.category ?? undefined,
      blur: m.blurDataURL ?? undefined,
      position: mediaPosition(m),
    })
  }
  if (items.length === 0) return null
  return (
    <div className="mx-auto max-w-[1440px] px-7 py-[clamp(56px,7vw,96px)]">
      {block.title && (
        <h2 className="mb-9 mt-0 font-heading text-[clamp(30px,4vw,46px)] font-extrabold leading-[1.05] text-navy">{block.title}</h2>
      )}
      <Gallery items={items} />
    </div>
  )
}
