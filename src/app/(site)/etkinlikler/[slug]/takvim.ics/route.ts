import { findRedirect, getEventBySlug } from '@/lib/cms'
import { buildIcs, programToIcsEvents } from '@/lib/ics'
import { docPath } from '@/lib/preview'
import { siteUrl } from '@/lib/site-url'

/** An event path, optionally followed by a ?query or #fragment (dropped for the calendar). */
const EVENT_PATH = /^(\/etkinlikler\/[^/?#]+)(?:[?#].*)?$/

/** The event's whole program as an iCalendar file ("Tüm programı takvime ekle"). Published events only. */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }): Promise<Response> {
  const { slug } = await params
  try {
    const event = await getEventBySlug(slug)
    if (!event) {
      // A saved calendar link of a renamed event follows the page's slug redirect.
      const to = await findRedirect(docPath('events', slug))
      const eventPath = to?.match(EVENT_PATH)?.[1]
      if (eventPath) return new Response(null, { status: 308, headers: { location: `${eventPath}/takvim.ics` } })
      return new Response(null, { status: 404 })
    }

    const url = `${siteUrl()}${docPath('events', event.slug)}`
    const ics = buildIcs(programToIcsEvents(event.program ?? [], { eventSlug: event.slug, venue: event.venue, url }), {
      name: event.title,
    })
    return new Response(ics, { headers: { 'content-type': 'text/calendar; charset=utf-8' } })
  } catch (err) {
    console.error('[takvim] Takvim dosyası hazırlanamadı:', err)
    return new Response('Takvim şu an hazırlanamıyor. Lütfen biraz sonra tekrar deneyin.', {
      status: 503,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'retry-after': '60' },
    })
  }
}
