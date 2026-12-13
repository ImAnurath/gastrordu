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

/** "az önce", "5 dakika önce", "2 saat önce", "dün", "3 gün önce". Empty string for invalid input. */
export const relativeTimeTR = (date: string | Date, now: Date): string => {
  const t = new Date(date).getTime()
  if (Number.isNaN(t)) return ''
  const diff = Math.max(0, now.getTime() - t)
  const minutes = Math.floor(diff / 60e3)
  if (minutes < 1) return 'az önce'
  if (minutes < 60) return `${minutes} dakika önce`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours} saat önce`
  const days = Math.floor(hours / 24)
  return days === 1 ? 'dün' : `${days} gün önce`
}

const istanbulDay = (d: Date) => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', { timeZone: TZ, day: 'numeric', month: 'numeric', year: 'numeric' })
      .formatToParts(d)
      .map((x) => [x.type, x.value]),
  )
  return { year: Number(p.year), month: Number(p.month), day: Number(p.day) }
}

const dayNumber = (d: Date) => {
  const { year, month, day } = istanbulDay(d)
  return Date.UTC(year, month - 1, day) / 86400e3
}

// A deadline of exactly midnight ends the day before, so the last usable instant is 1 ms earlier.
const lastUsable = (deadline: string) => {
  const t = new Date(deadline).getTime()
  return Number.isNaN(t) ? null : new Date(t - 1)
}

/** "Son gün 24 Temmuz"; the year is added when it differs from `now`'s (Istanbul). Empty for an unreadable date. */
export const deadlineDayTR = (deadline: string, now: Date): string => {
  const last = lastUsable(deadline)
  if (!last) return ''
  const p = parts(last.toISOString())
  if (!p) return ''
  const sameYear = istanbulDay(last).year === istanbulDay(now).year
  return `Son gün ${p.day} ${p.month}${sameYear ? '' : ` ${p.year}`}`
}

/** "Bugün son gün, saat 18:00", "Bugün son gün", "Yarın son gün", otherwise the dated form. */
export const deadlineLabelTR = (deadline: string, now: Date): string => {
  const last = lastUsable(deadline)
  if (!last) return ''
  const diff = dayNumber(last) - dayNumber(now)
  if (diff === 0) {
    const time = new Intl.DateTimeFormat('tr-TR', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(deadline))
    return time === '00:00' || time === '23:59' ? 'Bugün son gün' : `Bugün son gün, saat ${time}`
  }
  if (diff === 1) return 'Yarın son gün'
  return deadlineDayTR(deadline, now)
}
