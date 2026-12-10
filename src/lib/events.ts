const TZ = 'Europe/Istanbul'

const dayFmt = new Intl.DateTimeFormat('en-CA', {
  timeZone: TZ,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

const labelFmt = new Intl.DateTimeFormat('tr-TR', {
  timeZone: TZ,
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  weekday: 'long',
})

/** Calendar day (YYYY-MM-DD) of an instant or ISO string, in Istanbul. */
const istanbulDay = (value: string | Date): string => dayFmt.format(new Date(value))

export const isPastEvent = (event: { endDate: string }, now: Date = new Date()): boolean => {
  if (!event.endDate || Number.isNaN(new Date(event.endDate).getTime())) return false
  return istanbulDay(now) > istanbulDay(event.endDate)
}

export const groupProgramByDay = <T extends { date: string; time?: string | null }>(
  items: T[],
): { date: string; label: string; items: T[] }[] => {
  const byDay = new Map<string, T[]>()
  for (const item of items) {
    const day = istanbulDay(item.date)
    const list = byDay.get(day) ?? []
    list.push(item)
    byDay.set(day, list)
  }
  return [...byDay.keys()].sort().map((day) => {
    const parts = Object.fromEntries(
      labelFmt.formatToParts(new Date(`${day}T12:00:00Z`)).map((p) => [p.type, p.value]),
    )
    return {
      date: day,
      label: `${parts.day} ${parts.month} ${parts.year} · ${parts.weekday}`,
      items: [...byDay.get(day)!].sort((a, b) => (a.time ?? '').localeCompare(b.time ?? '')),
    }
  })
}
