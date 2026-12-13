import Link from 'next/link'
import type { Event } from '@/payload-types'
import { isPastEvent } from '@/lib/events'
import { formatDateRangeTR } from '@/lib/format'
import { BlurImage } from '@/components/BlurImage'
import { CoverTransition } from '@/components/PageTransition'
import { mediaAlt, mediaBlur, mediaDims, mediaPosition, mediaSrcSet, mediaUrl } from '@/lib/media'

export type EventsMode = 'upcoming' | 'past' | 'featured' | 'all'

const CARD =
  'overflow-hidden rounded-2xl border border-[#E4DDC9] bg-[#FCFBF6] transition hover:-translate-y-[5px] hover:shadow-[0_18px_34px_-22px_rgba(22,38,63,.45)]'

type Level = 'h2' | 'h3' | 'h4'

function EventCard({ event, morph, priority, Heading }: { event: Event; morph: boolean; priority: boolean; Heading: Level }) {
  const src = mediaUrl(event.coverImage, 'card')
  return (
    <article className={CARD}>
      {src && (
        <CoverTransition name={morph ? `event-cover-${event.id}` : undefined}>
          <BlurImage
            src={src}
            alt={mediaAlt(event.coverImage)}
            blur={mediaBlur(event.coverImage)}
            position={mediaPosition(event.coverImage)}
            srcSet={mediaSrcSet(event.coverImage)}
            sizes="(min-width: 1440px) 340px, (min-width: 640px) 45vw, 92vw"
            {...mediaDims(event.coverImage)}
            priority={priority}
            className="aspect-[4/3] w-full"
            imgClassName="h-full w-full object-cover"
          />
        </CoverTransition>
      )}
      <div className="px-5 pb-[22px] pt-[18px]">
        <div className="mb-2 font-heading text-[13px] font-bold uppercase tracking-[0.1em] text-blue-deep">
          {formatDateRangeTR(event.startDate, event.endDate)}
        </div>
        <Heading className="m-0 font-heading text-[19px] font-extrabold text-navy">
          <Link href={`/etkinlikler/${event.slug}`} className="text-navy no-underline hover:text-coral-deep">
            {event.title}
          </Link>
        </Heading>
        {event.venue && <div className="mt-[6px] font-body text-[14px] text-[#556578]">
            <span aria-hidden="true">📍 </span>
            {event.venue}
          </div>}
        {event.summary && <p className="mb-0 mt-[9px] font-body text-[14.5px] leading-[1.5] text-[#556578]">{event.summary}</p>}
      </div>
    </article>
  )
}

function Grid({ events, morph, priorityId, Heading }: { events: Event[]; morph: boolean; priorityId?: number; Heading: Level }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(min(280px,100%),1fr))] gap-[22px]">
      {events.map((e) => (
        <EventCard key={e.id} event={e} morph={morph} priority={e.id === priorityId} Heading={Heading} />
      ))}
    </div>
  )
}

function Group({
  label,
  events,
  morph,
  priorityId,
  Heading,
}: {
  label: string
  events: Event[]
  morph: boolean
  priorityId?: number
  Heading: 'h2' | 'h3'
}) {
  if (events.length === 0) return null
  return (
    <section aria-label={label} className="mb-[38px]">
      <Heading className="mb-[18px] mt-0 font-heading text-[clamp(22px,2.6vw,28px)] font-extrabold text-navy">{label}</Heading>
      <Grid events={events} morph={morph} priorityId={priorityId} Heading={Heading === 'h2' ? 'h3' : 'h4'} />
    </section>
  )
}

/** Pure list view. In `all` mode events are split into upcoming / past via `isPastEvent(now)`. */
export function EventsListView({
  title,
  mode,
  events,
  now = new Date(),
  morph = false,
  priorityFirst = false,
}: {
  title?: string | null
  mode: EventsMode
  events: Event[]
  now?: Date
  /** Name the covers so they move to the detail page. Only the archive: on block pages one event can be listed twice. */
  morph?: boolean
  /** The first card is the first thing visitors see: load its photo ahead of the rest. Only the archive. */
  priorityFirst?: boolean
}) {
  const upcoming = events.filter((e) => !isPastEvent(e, now))
  const past = events.filter((e) => isPastEvent(e, now))
  // In `all` mode the first card on the page is the first upcoming one.
  const first = mode === 'all' ? [...upcoming, ...past][0] : events[0]
  const priorityId = priorityFirst ? first?.id : undefined
  // No skipped levels: the page title is the h1, the block's own title (if any) the h2.
  const group = title ? 'h3' : 'h2'

  return (
    <div className="mx-auto max-w-[1440px] px-7 py-[clamp(56px,7vw,96px)]">
      {title && (
        <h2 className="mb-[34px] mt-0 font-heading text-[clamp(30px,4vw,46px)] font-extrabold leading-[1.05] text-navy">{title}</h2>
      )}
      {events.length === 0 ? (
        <p className="m-0 font-body text-lg text-[#556578]">Yakında yeni etkinlikler eklenecek.</p>
      ) : mode === 'all' ? (
        <>
          <Group label="Yaklaşan etkinlikler" events={upcoming} morph={morph} priorityId={priorityId} Heading={group} />
          <Group label="Geçmiş etkinlikler" events={past} morph={morph} priorityId={priorityId} Heading={group} />
        </>
      ) : (
        <Grid events={events} morph={morph} priorityId={priorityId} Heading={group} />
      )}
    </div>
  )
}
