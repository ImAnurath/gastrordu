import { describe, expect, it } from 'vitest'
import { getNowNext, groupProgramByDay, isPastEvent, programItemStart } from '../events'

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

describe('getNowNext', () => {
  const item = (id: string, date: string, time?: string) => ({ id, date, time })
  const program = [
    item('a', '2026-07-18', '10:00'),
    item('b', '2026-07-18', '12:00'),
    item('c', '2026-07-18', '15:00'),
    item('u', '2026-07-18'),
    item('d', '2026-07-19', '11:00'),
  ]
  const at = (iso: string) => new Date(iso).getTime()

  it('programItemStart is null without a time and +03:00 with one', () => {
    expect(programItemStart({ date: '2026-07-18' })).toBeNull()
    expect(programItemStart({ date: '2026-07-18T00:00:00.000Z', time: '14:30' })).toBe(
      at('2026-07-18T14:30:00+03:00'),
    )
  })
  it('finds now and next mid-day', () => {
    const r = getNowNext(program, at('2026-07-18T11:00:00+03:00'))
    expect(r?.now?.id).toBe('a')
    expect(r?.next?.id).toBe('b')
  })
  it('before the first item: no now, next is first', () => {
    const r = getNowNext(program, at('2026-07-18T09:00:00+03:00'))
    expect(r?.now).toBeNull()
    expect(r?.next?.id).toBe('a')
  })
  it('last item lasts 2 hours, then next is the following day', () => {
    expect(getNowNext(program, at('2026-07-18T16:59:00+03:00'))?.now?.id).toBe('c')
    const r = getNowNext(program, at('2026-07-18T17:01:00+03:00'))
    expect(r?.now).toBeNull()
    expect(r?.next?.id).toBe('d')
  })
  it('after the last item on the last day: both null', () => {
    expect(getNowNext(program, at('2026-07-19T13:30:00+03:00'))).toEqual({ now: null, next: null })
  })
  it('is null outside the program days', () => {
    expect(getNowNext(program, at('2026-07-17T12:00:00+03:00'))).toBeNull()
    expect(getNowNext(program, at('2026-07-20T12:00:00+03:00'))).toBeNull()
  })
  it('handles late items across the UTC boundary', () => {
    const late = [item('x', '2026-07-18', '23:30')]
    const r = getNowNext(late, Date.UTC(2026, 6, 18, 20, 45))
    expect(r?.now?.id).toBe('x')
  })
  it('ignores untimed items', () => {
    const r = getNowNext([item('u', '2026-07-18'), item('a', '2026-07-18', '10:00')], at('2026-07-18T09:00:00+03:00'))
    expect(r?.next?.id).toBe('a')
  })
  it('returns null for nowMs 0', () => {
    expect(getNowNext(program, 0)).toBeNull()
  })
})
