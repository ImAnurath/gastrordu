import { getEventBySlug } from '@/lib/cms'
import { buildIcs, programToIcsEvents } from '@/lib/ics'
import { docPath } from '@/lib/preview'
import { siteUrl } from '@/lib/site-url'

/** The event's whole program as an iCalendar file ("Tüm programı takvime ekle"). Published events only. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }): Promise<Response> {
  const { slug } = await params
  const event = await getEventBySlug(slug)
  if (!event) return new Response(null, { status: 404 })

  const url = `${siteUrl()}${docPath('events', event.slug)}`
  const ics = buildIcs(programToIcsEvents(event.program ?? [], { eventSlug: event.slug, venue: event.venue, url }), {
    name: event.title,
  })
  return new Response(ics, { headers: { 'content-type': 'text/calendar; charset=utf-8' } })
}
