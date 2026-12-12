import { describe, expect, it } from 'vitest'
import { relativeTimeTR } from '../format'

describe('relativeTimeTR', () => {
  it.each([
    [5 * 1000, 'az önce'],
    [5 * 60e3, '5 dakika önce'],
    [2 * 3600e3, '2 saat önce'],
    [26 * 3600e3, 'dün'],
    [3 * 86400e3, '3 gün önce'],
    [-30 * 1000, 'az önce'],
    [20 * 86400e3, '20 gün önce'],
  ])('relativeTimeTR %i ms ago -> %s', (ago, text) => {
    const now = new Date('2026-12-11T12:00:00Z')
    expect(relativeTimeTR(new Date(now.getTime() - ago), now)).toBe(text)
  })

  it('accepts an ISO string and returns empty for garbage', () => {
    const now = new Date('2026-12-11T12:00:00Z')
    expect(relativeTimeTR('2026-12-11T10:00:00Z', now)).toBe('2 saat önce')
    expect(relativeTimeTR('nope', now)).toBe('')
  })
})
