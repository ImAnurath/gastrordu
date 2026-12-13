import { CollageStrip } from '@/components/CollageStrip'
import { mediaDims, mediaPosition, mediaSrcSet, mediaUrl } from '@/lib/media'
import type { BlockOf } from '../types'

export function CollageBlockComponent({ block }: { block: BlockOf<'collage'> }) {
  const images = (block.images ?? []).flatMap((m) => {
    const src = mediaUrl(m, 'card')
    return src ? [{ src, srcSet: mediaSrcSet(m), position: mediaPosition(m), ...mediaDims(m) }] : []
  })
  const labels = (block.labels ?? []).map((l) => l.label).filter((s): s is string => !!s)
  if (images.length === 0 && labels.length === 0) return null
  return <CollageStrip images={images} labels={labels} title={block.title ?? undefined} />
}
