import { mediaUrl } from '@/lib/media'
import { toEmbedUrl } from '@/lib/video'
import type { BlockOf } from '../types'

export function VideoBlockComponent({ block }: { block: BlockOf<'video'> }) {
  let player = null
  if (block.source === 'upload') {
    const src = mediaUrl(block.file)
    if (src) {
      const poster = mediaUrl(block.poster, 'hero') ?? undefined
      player = (
        <video src={src} poster={poster} controls playsInline preload="metadata" className="aspect-video w-full rounded-[18px] bg-navy" />
      )
    }
  } else {
    const embed = block.url ? toEmbedUrl(block.url) : null
    if (embed) {
      player = (
        <iframe
          src={embed}
          title={block.title || 'Video'}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="aspect-video w-full rounded-[18px] border-0 bg-navy"
        />
      )
    }
  }
  if (!player) return null
  return (
    <div className="mx-auto max-w-[1100px] px-7 py-[clamp(40px,5vw,72px)]">
      {block.title && (
        <h2 className="mb-6 mt-0 font-heading text-[clamp(28px,3.6vw,42px)] font-extrabold leading-[1.1] text-navy">{block.title}</h2>
      )}
      {player}
    </div>
  )
}
