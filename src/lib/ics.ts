import type { Event } from '@/payload-types'
import { istanbulDay, timedProgramSlots } from './events'

type ProgramItem = NonNullable<Event['program']>[number]

export type IcsEvent = {
  uid: string
  title: string
  start: Date
  end: Date
  allDay?: boolean
  location?: string
  description?: string
  url?: string
}

const escapeText = (s: string): string =>
  s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r\n|\r|\n/g, '\\n')

/** Fold at 75 octets (UTF-8 aware, never splits a character). */
const fold = (line: string): string => {
  const out: string[] = []
  let cur = ''
  let bytes = 0
  for (const ch of line) {
    const b = new TextEncoder().encode(ch).length
    const limit = out.length === 0 ? 75 : 74 // continuation lines carry a leading space
    if (bytes + b > limit) {
      out.push(cur)
      cur = ''
      bytes = 0
    }
    cur += ch
    bytes += b
  }
  out.push(cur)
  return out.join('\r\n ')
}

const utcStamp = (d: Date): string => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const dateStamp = (d: Date): string => istanbulDay(d).replace(/-/g, '')

export const buildIcs = (events: IcsEvent[], opts: { name: string; now?: Date }): string => {
  const stamp = utcStamp(opts.now ?? new Date())
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//GastroOrdu//Program//TR',
    'CALSCALE:GREGORIAN',
    `X-WR-CALNAME:${escapeText(opts.name)}`,
  ]
  for (const e of events) {
    lines.push('BEGIN:VEVENT', `UID:${e.uid}`, `DTSTAMP:${stamp}`)
    if (e.allDay) {
      lines.push(`DTSTART;VALUE=DATE:${dateStamp(e.start)}`, `DTEND;VALUE=DATE:${dateStamp(e.end)}`)
    } else {
      lines.push(`DTSTART:${utcStamp(e.start)}`, `DTEND:${utcStamp(e.end)}`)
    }
    lines.push(`SUMMARY:${escapeText(e.title)}`)
    if (e.location) lines.push(`LOCATION:${escapeText(e.location)}`)
    if (e.description) lines.push(`DESCRIPTION:${escapeText(e.description)}`)
    if (e.url) lines.push(`URL:${e.url}`)
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return lines.map((l) => `${fold(l)}\r\n`).join('')
}

export const programToIcsEvents = (
  program: ProgramItem[],
  ctx: { eventSlug: string; venue?: string | null; url: string },
): IcsEvent[] => {
  const slots = new Map(timedProgramSlots(program, 60 * 60 * 1000).map((s) => [s.item, s]))
  return program.map((item, i) => {
    const slot = slots.get(item)
    const base = {
      uid: `${ctx.eventSlug}-${item.id ?? i}@gastroordu`,
      title: item.title,
      location: item.location || ctx.venue || undefined,
      description: item.description || undefined,
      url: ctx.url,
    }
    if (slot) return { ...base, start: new Date(slot.start), end: new Date(slot.end) }
    const dayStart = new Date(`${istanbulDay(item.date)}T00:00:00+03:00`)
    return { ...base, allDay: true, start: dayStart, end: new Date(dayStart.getTime() + 24 * 60 * 60 * 1000) }
  })
}
