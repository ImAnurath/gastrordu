import { describe, expect, it } from 'vitest'
import { REPORT_LIMITS, sanitizeReport } from '../error-reports'

const ORIGIN = 'https://gastroordu.com'

describe('sanitizeReport', () => {
  it('keeps a valid report and defaults kind to client', () => {
    expect(sanitizeReport({ digest: 'abc123', path: '/etkinlikler/x' }, ORIGIN)).toEqual({
      digest: 'abc123',
      path: '/etkinlikler/x',
      kind: 'client',
    })
  })

  it('keeps kind server and the optional fields', () => {
    expect(
      sanitizeReport(
        { digest: 'd', path: '/', kind: 'server', message: 'boom', userAgent: 'UA', note: 'Sayfa açılmadı' },
        ORIGIN,
      ),
    ).toEqual({ digest: 'd', path: '/', kind: 'server', message: 'boom', userAgent: 'UA', note: 'Sayfa açılmadı' })
  })

  it('treats an unknown kind as client', () => {
    expect(sanitizeReport({ digest: 'd', path: '/', kind: 'admin' }, ORIGIN)?.kind).toBe('client')
  })

  it('strips the query and hash from the path', () => {
    expect(sanitizeReport({ digest: 'd', path: '/a?x=1#h' }, ORIGIN)?.path).toBe('/a')
    expect(sanitizeReport({ digest: 'd', path: '/a#h?x=1' }, ORIGIN)?.path).toBe('/a')
  })

  it('truncates every field to its cap', () => {
    const r = sanitizeReport(
      {
        digest: 'd'.repeat(500),
        path: `/${'p'.repeat(500)}`,
        message: 'm'.repeat(2000),
        userAgent: 'u'.repeat(2000),
        note: 'n'.repeat(5000),
      },
      ORIGIN,
    )
    expect(r?.digest).toHaveLength(100)
    expect(r?.path).toHaveLength(300)
    expect(r?.message).toHaveLength(500)
    expect(r?.userAgent).toHaveLength(300)
    expect(r?.note).toHaveLength(1000)
    expect(REPORT_LIMITS).toEqual({ path: 300, digest: 100, message: 500, userAgent: 300, note: 1000 })
  })

  it('drops empty or non-string optional fields', () => {
    expect(sanitizeReport({ digest: 'd', path: '/', note: '   ', message: 42, userAgent: null }, ORIGIN)).toEqual({
      digest: 'd',
      path: '/',
      kind: 'client',
    })
  })

  it.each([
    ['a missing digest', { path: '/a' }],
    ['an empty digest', { digest: '  ', path: '/a' }],
    ['a non-string digest', { digest: 5, path: '/a' }],
    ['a missing path', { digest: 'd' }],
    ['an empty path', { digest: 'd', path: '' }],
    ['an absolute URL', { digest: 'd', path: 'https://evil/x' }],
    ['a relative path', { digest: 'd', path: 'a/b' }],
    ['a protocol-relative path', { digest: 'd', path: '//evil/x' }],
    ['a backslash path', { digest: 'd', path: '/\\evil/x' }],
  ])('returns null for %s', (_, input) => {
    expect(sanitizeReport(input, ORIGIN)).toBeNull()
  })

  it.each([null, undefined, 'x', 42, []])('returns null for a non-object body %j', (input) => {
    expect(sanitizeReport(input, ORIGIN)).toBeNull()
  })
})
