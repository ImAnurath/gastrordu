import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it, expect } from 'vitest'
import config from '../../../tailwind.config'

const colors = (config.theme?.extend?.colors ?? {}) as Record<string, string>

const channel = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => channel(parseInt(hex.slice(i, i + 2), 16) / 255))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** WCAG contrast ratio; `alpha` blends the text colour over the background. */
const contrast = (fg: string, bg: string, alpha = 1) => {
  const mix = (i: number) =>
    Math.round(parseInt(fg.slice(i, i + 2), 16) * alpha + parseInt(bg.slice(i, i + 2), 16) * (1 - alpha))
  const blended = `#${[1, 3, 5].map((i) => mix(i).toString(16).padStart(2, '0')).join('')}`
  const [a, b] = [luminance(blended), luminance(bg)].sort((x, y) => y - x)
  return (a + 0.05) / (b + 0.05)
}

const SAND = '#ECE6D6'
const CARD = '#FCFBF6'
const LIGHT_TEXT = '#F7F4EA'
const FOOTER_GREY = '#8794AA'

describe('design tokens', () => {
  it('exposes festival palette', () => {
    expect(colors.cream).toBe('#F4F0E5')
    expect(colors.navy).toBe('#16263F')
    expect(colors.coral).toBe('#E9694E')
    expect(colors.blue).toBe('#48B4D6')
    expect(colors['coral-deep']).toBe('#AF432B')
  })
})

describe('text contrast (WCAG AA, 4.5)', () => {
  it('coral-deep text is readable on cream, sand and cards', () => {
    for (const bg of [colors.cream, SAND, CARD]) expect(contrast(colors['coral-deep'], bg)).toBeGreaterThanOrEqual(4.5)
  })
  it('light text on a coral-deep fill is readable, also when softened', () => {
    for (const fg of [LIGHT_TEXT, colors.cream]) expect(contrast(fg, colors['coral-deep'])).toBeGreaterThanOrEqual(4.5)
    expect(contrast(LIGHT_TEXT, colors['coral-deep'], 0.9)).toBeGreaterThanOrEqual(4.5)
  })
  it('coral text on navy and the footer greys on navy are readable', () => {
    expect(contrast(colors.coral, colors.navy)).toBeGreaterThanOrEqual(4.5)
    expect(contrast(FOOTER_GREY, colors.navy)).toBeGreaterThanOrEqual(4.5)
  })
  it('muted body text on cream and cards is readable', () => {
    for (const bg of [colors.cream, SAND, CARD]) expect(contrast('#556578', bg)).toBeGreaterThanOrEqual(4.5)
  })
})

const sources = (dir: string): string[] =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name)
    if (name === '__tests__') return []
    if (statSync(path).isDirectory()) return sources(path)
    return path.endsWith('.tsx') ? [path] : []
  })

describe('coral fills', () => {
  it('never put light text on the bright coral (use bg-coral-deep)', () => {
    const offenders: string[] = []
    for (const file of sources('src')) {
      for (const [str] of readFileSync(file, 'utf8').matchAll(/(['"`])(?:(?!\1)[^\n])*\1/g)) {
        if (/\bbg-coral(?!-deep)/.test(str) && /\btext-(cream|\[#F7F4EA\])/.test(str)) offenders.push(`${file}: ${str}`)
      }
    }
    expect(offenders).toEqual([])
  })
})
