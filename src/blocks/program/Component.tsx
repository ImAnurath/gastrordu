import type { Event } from '@/payload-types'
import type { BlockOf } from '../types'
import { ProgramView } from './View'

/**
 * `event` is populated by the data layer (depth 2). When the block has no (populated)
 * event it falls back to `currentEvent` (the event page being rendered); otherwise renders nothing.
 */
export function ProgramBlockComponent({ block, currentEvent }: { block: BlockOf<'program'>; currentEvent?: Event | null }) {
  const chosen = typeof block.event === 'object' && block.event !== null ? block.event : currentEvent
  return (
    <ProgramView
      title={block.title}
      program={chosen?.program}
      event={chosen ? { slug: chosen.slug, title: chosen.title, venue: chosen.venue } : undefined}
    />
  )
}
