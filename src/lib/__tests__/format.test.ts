import { describe, expect, it } from 'vitest'
import { deadlineDayTR, deadlineLabelTR, relativeTimeTR } from '../format'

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

describe('deadline labels', () => {
  const now = new Date('2026-07-20T12:00:00+03:00')

  it('names the last usable day, with the year only when it differs', () => {
    expect(deadlineDayTR('2026-07-24T23:59:59+03:00', now)).toBe('Son gün 24 Temmuz')
    expect(deadlineDayTR('2027-01-05T18:00:00+03:00', now)).toBe('Son gün 5 Ocak 2027')
    expect(deadlineDayTR('garbage', now)).toBe('')
  })

  it('treats midnight as the end of the day before', () => {
    expect(deadlineDayTR('2026-07-25T00:00:00+03:00', now)).toBe('Son gün 24 Temmuz')
    expect(deadlineDayTR('2027-01-01T00:00:00+03:00', now)).toBe('Son gün 31 Aralık')
  })

  it('says today and tomorrow, with the hour when it is not a day end', () => {
    expect(deadlineLabelTR('2026-07-20T18:00:00+03:00', now)).toBe('Bugün son gün, saat 18:00')
    expect(deadlineLabelTR('2026-07-20T23:59:59+03:00', now)).toBe('Bugün son gün')
    expect(deadlineLabelTR('2026-07-21T00:00:00+03:00', now)).toBe('Bugün son gün')
    expect(deadlineLabelTR('2026-07-21T18:00:00+03:00', now)).toBe('Yarın son gün')
    expect(deadlineLabelTR('2026-07-24T18:00:00+03:00', now)).toBe('Son gün 24 Temmuz')
  })

  it('counts days across New Year', () => {
    expect(deadlineLabelTR('2027-01-01T18:00:00+03:00', new Date('2026-12-31T12:00:00+03:00'))).toBe('Yarın son gün')
  })

  it('counts days in Istanbul, not UTC', () => {
    expect(deadlineLabelTR('2026-07-21T18:00:00+03:00', new Date('2026-07-20T22:30:00Z'))).toBe('Bugün son gün, saat 18:00')
  })
})
