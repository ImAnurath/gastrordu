const TZ = 'Europe/Istanbul'

const parts = (iso: string) => {
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return null
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('tr-TR', { timeZone: TZ, day: 'numeric', month: 'long', year: 'numeric' })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  )
  return { day: p.day, month: p.month, year: p.year }
}

/** "14 Temmuz 2026" (Istanbul); empty string for missing/invalid input. */
export const formatDateTR = (iso: string | null | undefined): string => {
  const p = iso ? parts(iso) : null
  return p ? `${p.day} ${p.month} ${p.year}` : ''
}

/** "30–31 Temmuz 2026", "30 Temmuz – 2 Ağustos 2026", or a single date. */
export const formatDateRangeTR = (start: string | null | undefined, end: string | null | undefined): string => {
  const s = start ? parts(start) : null
  const e = end ? parts(end) : null
  if (!s) return e ? `${e.day} ${e.month} ${e.year}` : ''
  if (!e || (s.day === e.day && s.month === e.month && s.year === e.year)) return `${s.day} ${s.month} ${s.year}`
  if (s.month === e.month && s.year === e.year) return `${s.day}–${e.day} ${s.month} ${s.year}`
  if (s.year === e.year) return `${s.day} ${s.month} – ${e.day} ${e.month} ${s.year}`
  return `${s.day} ${s.month} ${s.year} – ${e.day} ${e.month} ${e.year}`
}
