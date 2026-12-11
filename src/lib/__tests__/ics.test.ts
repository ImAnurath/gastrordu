import { describe, expect, it } from 'vitest'
import { buildIcs, programToIcsEvents } from '../ics'

const ctx = { eventSlug: 'ordu-2026', venue: 'Boztepe', url: 'https://example.com/etkinlik' }
const now = new Date('2026-07-01T00:00:00Z')
const unfold = (s: string) => s.replace(/\r\n /g, '')

describe('buildIcs', () => {
  const events = programToIcsEvents(
    [
      { id: 'p1', date: '2026-07-18T00:00:00.000Z', time: '14:30', title: 'Pide', location: 'Sahil' },
      { id: 'p2', date: '2026-07-18T00:00:00.000Z', time: '16:00', title: 'Ezme' },
      { id: 'p3', date: '2026-07-18T00:00:00.000Z', title: 'Gün boyu' },
    ],
    ctx,
  )
  const ics = buildIcs(events, { name: 'GastroOrdu', now })

  it('has the header and CRLF endings', () => {
    expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//GastroOrdu//Program//TR')).toBe(true)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    expect(ics.replace(/\r\n/g, '').includes('\n')).toBe(false)
  })
  it('converts Istanbul times to UTC', () => {
    expect(ics).toContain('DTSTART:20260718T113000Z')
    expect(ics).toContain('DTEND:20260718T130000Z')
  })
  it('emits all-day dates', () => {
    expect(ics).toContain('DTSTART;VALUE=DATE:20260718')
    expect(ics).toContain('DTEND;VALUE=DATE:20260719')
  })
  it('uses item location, else the venue, and stable uids', () => {
    expect(ics).toContain('LOCATION:Sahil')
    expect(ics).toContain('LOCATION:Boztepe')
    expect(ics).toContain('UID:ordu-2026-p1@gastroordu')
    expect(buildIcs(programToIcsEvents([{ id: 'p1', date: '2026-07-18', time: '14:30', title: 'Pide' }], ctx), { name: 'x', now }))
      .toBe(buildIcs(programToIcsEvents([{ id: 'p1', date: '2026-07-18', time: '14:30', title: 'Pide' }], ctx), { name: 'x', now }))
  })
  it('last timed item lasts 1 hour', () => {
    expect(ics).toContain('DTSTART:20260718T130000Z\r\nDTEND:20260718T140000Z')
  })
  it('escapes text', () => {
    const out = buildIcs(
      [{ uid: 'u', title: 'Pide, Fındık; Ezme\nTadım', start: now, end: now }],
      { name: 'n', now },
    )
    expect(unfold(out)).toContain('SUMMARY:Pide\\, Fındık\\; Ezme\\nTadım')
  })
  it('folds long lines at 75 octets without splitting characters', () => {
    const title = 'Fındık şöleni '.repeat(15).slice(0, 200)
    const out = buildIcs([{ uid: 'u', title, start: now, end: now }], { name: 'n', now })
    const lines = out.split('\r\n')
    for (const l of lines) expect(Buffer.byteLength(l, 'utf8')).toBeLessThanOrEqual(75)
    expect(lines.filter((l) => l.startsWith(' ')).length).toBeGreaterThan(0)
    expect(unfold(out)).toContain(`SUMMARY:${title}`)
  })
})

describe('buildIcs text escaping', () => {
  it('escapes a lone carriage return so it cannot start a new property', () => {
    const start = new Date('2026-07-18T10:00:00Z')
    const ics = buildIcs([{ uid: 'u1', title: 'a\rX-INJECT:1', start, end: start }], { name: 'T' })
    const lines = ics.split('\r\n')
    expect(lines.some((l) => l.startsWith('X-INJECT'))).toBe(false)
    expect(ics.replace(/\r\n/g, '').includes('\r')).toBe(false)
    expect(ics).toContain('SUMMARY:a\\nX-INJECT:1')
  })
})
