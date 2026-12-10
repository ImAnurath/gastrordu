import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useStarred } from '../programim'

const SLUG = 'ordu-2026'
const KEY = `gastroordu:programim:${SLUG}`

afterEach(() => {
  vi.restoreAllMocks()
  localStorage.clear()
})

describe('useStarred', () => {
  it('persists a toggle and a second instance sees the change', () => {
    const a = renderHook(() => useStarred(SLUG))
    const b = renderHook(() => useStarred(SLUG))
    expect(a.result.current.available).toBe(true)
    expect(a.result.current.starred.size).toBe(0)

    act(() => a.result.current.toggle('p1'))
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual(['p1'])
    expect(b.result.current.starred.has('p1')).toBe(true)

    act(() => b.result.current.toggle('p1'))
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual([])
    expect(a.result.current.starred.has('p1')).toBe(false)
  })

  it('keeps events apart and follows storage events from other tabs', () => {
    const other = renderHook(() => useStarred('baska-etkinlik'))
    const mine = renderHook(() => useStarred(SLUG))
    act(() => {
      localStorage.setItem(KEY, JSON.stringify(['p2', 'p3']))
      window.dispatchEvent(new StorageEvent('storage', { key: KEY }))
    })
    expect([...mine.result.current.starred]).toEqual(['p2', 'p3'])
    expect(other.result.current.starred.size).toBe(0)
  })

  it('treats corrupt JSON as an empty list', () => {
    localStorage.setItem(KEY, '{bozuk')
    const { result } = renderHook(() => useStarred(SLUG))
    expect(result.current.available).toBe(true)
    expect(result.current.starred.size).toBe(0)
    act(() => result.current.toggle('p1'))
    expect(JSON.parse(localStorage.getItem(KEY)!)).toEqual(['p1'])
  })

  it('reports unavailable when localStorage throws on access', () => {
    vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new DOMException('denied', 'SecurityError')
    })
    const { result } = renderHook(() => useStarred(SLUG))
    expect(result.current.available).toBe(false)
    expect(result.current.starred.size).toBe(0)
    expect(() => act(() => result.current.toggle('p1'))).not.toThrow()
  })
})
