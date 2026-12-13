export type SearchEntry = {
  kind: 'event' | 'news'
  href: string
  title: string
  dateLabel: string
  /** Start or publish date in ms: equal scores show the newest first. */
  sort: number
  summary: string
  /** Body text for matching, capped at 3000 characters. */
  text: string
}

const FOLD: Record<string, string> = {
  ç: 'c', Ç: 'c', ğ: 'g', Ğ: 'g', ı: 'i', İ: 'i', I: 'i', ö: 'o', Ö: 'o', ş: 's', Ş: 's', ü: 'u', Ü: 'u',
  â: 'a', Â: 'a', î: 'i', Î: 'i', û: 'u', Û: 'u',
}

/** Lower-cases and drops Turkish marks one character at a time, so the result has the input's length. */
export const foldTR = (s: string): string => {
  let out = ''
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    const lower = FOLD[ch] ?? ch.toLowerCase()
    out += lower.length === 1 ? lower : ch
  }
  return out
}

const NOT_WORD = /[^\p{L}\p{N}]+/u
const isWordChar = (ch: string | undefined) => !!ch && !NOT_WORD.test(ch)

// NFC first: a letter typed as s + combining cedilla must equal the one-character ş.
export const queryWords = (q: string): string[] =>
  foldTR(q.normalize('NFC')).split(NOT_WORD).filter(Boolean).slice(0, 8)

/**
 * A folded word and, for four letters or more, its softened form: a final k or p becomes ğ or b
 * before a vowel, so "şenlik" must also find "şenliği" and "kebap" must find "kebabı".
 */
const wordForms = (word: string): string[] => {
  if (word.length < 4) return [word]
  if (word.endsWith('k')) return [word, `${word.slice(0, -1)}g`]
  if (word.endsWith('p')) return [word, `${word.slice(0, -1)}b`]
  return [word]
}

const lettersIn = (s: string) => (s.match(/[\p{L}\p{N}]/gu) ?? []).length

/** A query is searched only with at least two letters or digits; the page and the search share this rule. */
export const isSearchable = (q: string): boolean => lettersIn(q.normalize('NFC')) >= 2

const wordScore = (word: string, title: string, summary: string, text: string): number => {
  let best = 0
  for (let at = title.indexOf(word); at !== -1; at = title.indexOf(word, at + 1)) {
    best = Math.max(best, at === 0 || !isWordChar(title[at - 1]) ? 8 : 5)
    if (best === 8) break
  }
  if (best < 3 && summary.includes(word)) best = 3
  if (best < 1 && text.includes(word)) best = 1
  return best
}

/** An entry with its texts already folded, so a search does not fold them again on every letter. */
export type FoldedEntry = { entry: SearchEntry; title: string; summary: string; text: string }

export const foldEntry = (entry: SearchEntry): FoldedEntry => ({
  entry,
  title: foldTR(entry.title),
  summary: foldTR(entry.summary),
  text: foldTR(entry.text),
})

export const searchFolded = (entries: FoldedEntry[], q: string): FoldedEntry[] => {
  if (!isSearchable(q)) return []
  const words = queryWords(q)
  if (words.length === 0) return []
  const scored: { folded: FoldedEntry; score: number }[] = []
  for (const folded of entries) {
    const { title, summary, text } = folded
    let score = 0
    for (const word of words) {
      const s = Math.max(...wordForms(word).map((form) => wordScore(form, title, summary, text)))
      if (s === 0) {
        score = 0
        break
      }
      score += s
    }
    if (score > 0) scored.push({ folded, score })
  }
  return scored.sort((a, b) => b.score - a.score || b.folded.entry.sort - a.folded.entry.sort).map((x) => x.folded)
}

export const searchEntries = (entries: SearchEntry[], q: string): SearchEntry[] =>
  searchFolded(entries.map(foldEntry), q).map((f) => f.entry)

/** The original string cut into plain and matching parts; the parts join back to the input. */
export const highlight = (s: string, words: string[]): { text: string; hit: boolean }[] => {
  if (!s) return []
  const folded = foldTR(s)
  const ranges: [number, number][] = []
  for (const word of words.flatMap(wordForms)) {
    if (!word) continue
    for (let at = folded.indexOf(word); at !== -1; at = folded.indexOf(word, at + 1)) ranges.push([at, at + word.length])
  }
  ranges.sort((a, b) => a[0] - b[0])
  const merged: [number, number][] = []
  for (const r of ranges) {
    const last = merged[merged.length - 1]
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1])
    else merged.push([r[0], r[1]])
  }
  const parts: { text: string; hit: boolean }[] = []
  let pos = 0
  for (const [from, to] of merged) {
    if (from > pos) parts.push({ text: s.slice(pos, from), hit: false })
    parts.push({ text: s.slice(from, to), hit: true })
    pos = to
  }
  if (pos < s.length) parts.push({ text: s.slice(pos), hit: false })
  return parts
}

const SNIPPET_LENGTH = 140

/** What to show under a result: the summary, or the body text around the first hit. */
export const snippet = ({ entry, summary, text }: FoldedEntry, words: string[]): string => {
  const forms = words.flatMap(wordForms)
  const inSummary = forms.some((w) => summary.includes(w))
  if (inSummary) return entry.summary
  const hits = forms.map((w) => text.indexOf(w)).filter((i) => i !== -1)
  if (hits.length === 0) return entry.summary
  const hit = Math.min(...hits)
  let start = Math.max(0, hit - Math.floor(SNIPPET_LENGTH / 3))
  if (start > 0) start = entry.text.lastIndexOf(' ', start) + 1
  let end = Math.min(entry.text.length, start + SNIPPET_LENGTH)
  if (end < entry.text.length) {
    const space = entry.text.indexOf(' ', end)
    end = space === -1 ? entry.text.length : space
  }
  const body = entry.text.slice(start, end).trim()
  return `${start > 0 ? '…' : ''}${body}${end < entry.text.length ? '…' : ''}`
}
