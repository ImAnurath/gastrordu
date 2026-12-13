// Advance widths of the heading font (Archivo, weight 900) in em, measured per letter and rounded up.
const CAPITAL = 0.84
const LOWER = 0.64
const NARROW = 0.45
const WIDE = 1

const widthOf = (ch: string): number => {
  if (/[mwMW]/.test(ch)) return WIDE
  if (/[iıİIljtfr.,'’:;!|-]/u.test(ch)) return NARROW
  if (/[\p{Lu}\p{N}]/u.test(ch)) return CAPITAL
  return LOWER
}

/** Width in em of the widest word: lines wrap between words, so that is what must fit the column. */
export const titleWidthEm = (title: string): number => {
  const widest = Math.max(
    0,
    ...title
      .split(/\s+/)
      .map((word) => [...word].reduce((sum, ch) => sum + widthOf(ch), 0)),
  )
  return Math.round(Math.max(widest, CAPITAL) * 100) / 100
}
