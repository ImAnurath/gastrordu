import { listEvents } from '@/lib/cms'
import type { BlockOf } from '../types'
import { EventsListView } from './View'

export async function EventsListBlockComponent({ block }: { block: BlockOf<'eventsList'> }) {
  const mode = block.mode ?? 'upcoming'
  const now = new Date()
  const events = await listEvents({ mode, limit: block.limit ?? undefined, now })
  return <EventsListView title={block.title} mode={mode} events={events} now={now} />
}
