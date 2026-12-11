export type OgKind = 'etkinlik' | 'haber' | 'sayfa'

/** Path of the generated share image; `?v=` (the doc's updatedAt) makes a changed doc get a fresh URL. */
export const ogImagePath = (kind: OgKind | 'site', slug?: string, updatedAt?: string | null): string => {
  const base = kind === 'site' ? '/og/site' : `/og/${kind}/${encodeURIComponent(slug ?? '')}`
  const v = updatedAt ? Date.parse(updatedAt) : NaN
  return Number.isNaN(v) ? base : `${base}?v=${v}`
}

const MAX_CHARS = 140

/** Title text and font size that fit the share card: smaller type for longer titles, cut at 140 characters. */
export const fitTitle = (title: string): { text: string; fontSize: number } => {
  const fontSize = title.length < 40 ? 72 : title.length <= 80 ? 60 : 52
  const text = title.length > MAX_CHARS ? `${title.slice(0, MAX_CHARS).trimEnd()}…` : title
  return { text, fontSize }
}
