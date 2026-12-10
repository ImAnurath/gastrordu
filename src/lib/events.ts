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
export const istanbulDay = (value: string | Date): string => dayFmt.format(new Date(value))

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

const HOUR_MS = 60 * 60 * 1000

/** Epoch ms of an item's start (Istanbul, UTC+3, no DST). Null for untimed items. */
export const programItemStart = (item: { date: string; time?: string | null }): number | null => {
  if (!item.time) return null
  const ms = new Date(`${istanbulDay(item.date)}T${item.time}:00+03:00`).getTime()
  return Number.isNaN(ms) ? null : ms
}

/**
 * Timed items of a program with their start/end, sorted by start. An item ends
 * when the next timed item of the same Istanbul day starts, else after `lastMs`.
 */
export const timedProgramSlots = <T extends { date: string; time?: string | null }>(
  program: T[],
  lastMs: number,
): { item: T; start: number; end: number }[] => {
  const timed = program
    .map((item) => ({ item, start: programItemStart(item), day: istanbulDay(item.date) }))
    .filter((x): x is { item: T; start: number; day: string } => x.start !== null)
    .sort((a, b) => a.start - b.start)
  return timed.map((x) => {
    const following = timed.find((y) => y.day === x.day && y.start > x.start)
    return { item: x.item, start: x.start, end: following ? following.start : x.start + lastMs }
  })
}

export const getNowNext = <T extends { id?: string | null; date: string; time?: string | null }>(
  program: T[],
  nowMs: number,
): { now: T | null; next: T | null } | null => {
  if (nowMs === 0 || program.length === 0) return null
  const days = program.map((i) => istanbulDay(i.date)).sort()
  const today = istanbulDay(new Date(nowMs))
  if (today < days[0] || today > days[days.length - 1]) return null
  const slots = timedProgramSlots(program, 2 * HOUR_MS)
  return {
    now: slots.find((s) => s.start <= nowMs && nowMs < s.end)?.item ?? null,
    next: slots.find((s) => s.start > nowMs)?.item ?? null,
  }
}
