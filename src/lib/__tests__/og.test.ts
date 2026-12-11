import { describe, expect, it } from 'vitest'
import { fitTitle, ogImagePath } from '../og'

describe('og helpers', () => {
  it('builds versioned share image paths', () => {
    expect(ogImagePath('etkinlik', 'ordu-2027', '2026-12-11T10:00:00.000Z')).toBe(
      `/og/etkinlik/ordu-2027?v=${Date.parse('2026-12-11T10:00:00.000Z')}`,
    )
    expect(ogImagePath('site')).toBe('/og/site')
    expect(ogImagePath('site', undefined, '2026-12-11T10:00:00.000Z')).toBe(`/og/site?v=${Date.parse('2026-12-11T10:00:00.000Z')}`)
  })
  it('leaves off the version when the date is missing or invalid', () => {
    expect(ogImagePath('haber', 'x', null)).toBe('/og/haber/x')
    expect(ogImagePath('haber', 'x', 'nope')).toBe('/og/haber/x')
  })
  it('fits long titles', () => {
    expect(fitTitle('Kısa').fontSize).toBe(72)
    expect(fitTitle('x'.repeat(70)).fontSize).toBe(60)
    const long = fitTitle('x'.repeat(200))
    expect(long.fontSize).toBe(52)
    expect(long.text.endsWith('…')).toBe(true)
    expect(long.text.length).toBeLessThanOrEqual(141)
  })
})
