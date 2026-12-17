import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

// Every text colour the admin theme puts on a background must stay readable (WCAG AA, 4.5:1).
const scss = readFileSync(join(__dirname, '../../../app/(payload)/custom.scss'), 'utf8')

function token(name: string): string {
  const m = scss.match(new RegExp(`--gastro-${name}:\\s*(#[0-9a-f]{6})`, 'i'))
  if (!m) throw new Error(`--gastro-${name} is not defined as a hex colour`)
  return m[1]
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const WHITE = '#ffffff'

const pairs: Array<[string, string, string]> = [
  ['button text on primary', WHITE, token('coral-deep')],
  ['button text on primary hover', WHITE, token('coral-hover')],
  ['sidebar link on navy', token('nav-text'), token('navy')],
  ['sidebar group label on navy', token('nav-label'), token('navy')],
  ['navy text on cream page', token('navy'), token('cream')],
  ['help text on white field area', token('muted'), WHITE],
  ['help text on cream page', token('muted'), token('cream')],
  ['required star on white', token('coral-deep'), WHITE],
  ['published pill', token('published-text'), token('published-bg')],
  ['draft pill', token('draft-text'), token('draft-bg')],
  ['changed pill', token('changed-text'), token('changed-bg')],
]

describe('admin theme contrast', () => {
  it.each(pairs)('%s is at least 4.5:1', (_label, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5)
  })

  it('keeps the theme scoped to the light theme the admin is locked to', () => {
    expect(scss).toMatch(/\[data-theme='light'\]\s*\{[\s\S]*--theme-bg:\s*var\(--gastro-cream\)/)
  })
})
