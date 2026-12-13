import { describe, expect, it } from 'vitest'
import { titleWidthEm } from '../title-fit'

describe('titleWidthEm', () => {
  it('counts capitals and digits wide', () => {
    expect(titleWidthEm('ORDU\nGASTRONOMİ')).toBeCloseTo(8.17, 5)
    expect(titleWidthEm('2026')).toBeCloseTo(3.36, 5)
  })
  it('counts lower case narrower, so a mixed-case title is not shrunk for nothing', () => {
    expect(titleWidthEm('Gastronomi')).toBeLessThan(titleWidthEm('GASTRONOMİ') * 0.9)
  })
  it('never estimates lower case or wide signs too narrow', () => {
    expect(titleWidthEm('oooo')).toBeCloseTo(2.68, 5)
    for (const sign of ['&', '%', '@', '—', '…']) expect(titleWidthEm(sign.repeat(4))).toBe(titleWidthEm('WWWW'))
  })
  it('picks the widest word by estimate, not the longest', () => {
    expect(titleWidthEm('WWWW iiii')).toBe(titleWidthEm('WWWW'))
  })
  it('wraps between words, so only the widest word counts', () => {
    expect(titleWidthEm('ORDU GASTRONOMİ')).toBe(titleWidthEm('GASTRONOMİ'))
  })
  it('never returns zero', () => {
    expect(titleWidthEm('')).toBeGreaterThan(0)
  })
})
