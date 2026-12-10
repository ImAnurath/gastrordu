import { RichText } from '@/components/RichText'
import type { BlockOf } from '../types'

export function RichTextBlockComponent({ block }: { block: BlockOf<'richText'> }) {
  if (!block.content) return null
  return (
    <div className={`mx-auto px-7 py-[clamp(40px,5vw,72px)] ${block.width === 'wide' ? 'max-w-[1440px]' : 'max-w-[760px]'}`}>
      <RichText data={block.content} />
    </div>
  )
}
