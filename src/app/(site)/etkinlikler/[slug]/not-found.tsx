import { NotFoundView, type NotFoundSuggestion } from '@/components/NotFoundView'
import { listEvents } from '@/lib/cms'
import { formatDateRangeTR } from '@/lib/format'
import { docPath } from '@/lib/preview'

export default async function EventNotFound() {
  let suggestions: NotFoundSuggestion[] = []
  try {
    const events = await listEvents({ mode: 'upcoming', limit: 3 })
    suggestions = events.map((e) => ({
      href: docPath('events', e.slug),
      title: e.title,
      meta: formatDateRangeTR(e.startDate, e.endDate),
    }))
  } catch {
    // Suggestions are optional: render the plain 404.
  }
  return <NotFoundView section="event" suggestions={suggestions} />
}
