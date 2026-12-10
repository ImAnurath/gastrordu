import { describe, expect, it } from 'vitest'
import { groupProgramByDay, isPastEvent } from '../events'

describe('isPastEvent', () => {
  it('is not past late on the end day (Istanbul)', () => {
    expect(isPastEvent({ endDate: '2026-07-31' }, new Date('2026-07-31T23:30:00+03:00'))).toBe(false)
  })
  it('is past just after midnight following the end day', () => {
    expect(isPastEvent({ endDate: '2026-07-31' }, new Date('2026-08-01T00:00:01+03:00'))).toBe(true)
  })
  it('reads ISO UTC endDate as the Istanbul calendar day', () => {
    expect(
      isPastEvent({ endDate: '2026-07-31T00:00:00.000Z' }, new Date('2026-07-31T20:59:00Z')),
    ).toBe(false)
  })
})

describe('isPastEvent invalid input', () => {
  it('returns false for missing or invalid endDate', () => {
    expect(isPastEvent({ endDate: undefined as unknown as string })).toBe(false)
    expect(isPastEvent({ endDate: null as unknown as string })).toBe(false)
    expect(isPastEvent({ endDate: 'not a date' })).toBe(false)
  })
})

describe('groupProgramByDay', () => {
  it('groups by day, sorts by date then time, labels in Turkish', () => {
    const groups = groupProgramByDay([
      { date: '2026-07-31T00:00:00.000Z', time: '13:00', title: 'c' },
      { date: '2026-07-30T00:00:00.000Z', time: '13:00', title: 'b' },
      { date: '2026-07-30T00:00:00.000Z', time: '11:00', title: 'a' },
    ])
    expect(groups).toHaveLength(2)
    expect(groups[0].label).toBe('30 Temmuz 2026 · Perşembe')
    expect(groups[0].items.map((i) => i.title)).toEqual(['a', 'b'])
    expect(groups[1].items.map((i) => i.title)).toEqual(['c'])
  })
})
