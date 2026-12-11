// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { WARM_STAMP, isWarmable, warmPages } from '../warm'

const base = 'https://x'
const T = 1_700_000_000_000

function fakeCache() {
  const store = new Map<string, Response>()
  const cache = {
    match: async (k: string) => store.get(k)?.clone(),
    put: async (k: string, r: Response) => void store.set(k, r),
  } as unknown as Cache
  return { cache, keys: () => [...store.keys()].sort(), store }
}

const json = (urls: string[]) => new Response(JSON.stringify({ urls, festival: 'ordu-2027' }), { status: 200 })
function makeFetch(urls = ['/', '/etkinlikler/ordu-2027'], overrides: Record<string, () => Response> = {}) {
  return vi.fn(async (input: RequestInfo | URL) => {
    const path = new URL(String(input)).pathname
    if (overrides[path]) return overrides[path]()
    if (path === '/offline-urls.json') return json(urls)
    return new Response(`page ${path}`, { status: 200 })
  }) as unknown as typeof fetch & ReturnType<typeof vi.fn>
}

describe('warmPages', () => {
  it('fetches the list and stores each page plus the list and a stamp', async () => {
    const { cache, keys } = fakeCache()
    const fetchFn = makeFetch()
    expect(await warmPages({ cache, fetchFn, now: T, base })).toBe('warmed')
    expect(keys()).toEqual(['https://x/', 'https://x/__gastro-warm-stamp', 'https://x/etkinlikler/ordu-2027', 'https://x/offline-urls.json'])
    expect(vi.mocked(fetchFn).mock.calls.every(([, init]) => (init as RequestInit).credentials === 'omit')).toBe(true)
  })
  it('does nothing within 24 hours of the last warm-up', async () => {
    const { cache } = fakeCache()
    const fetchFn = makeFetch()
    await warmPages({ cache, fetchFn, now: T, base })
    vi.mocked(fetchFn).mockClear()
    expect(await warmPages({ cache, fetchFn, now: T + 23 * 3600e3, base })).toBe('fresh')
    expect(fetchFn).not.toHaveBeenCalled()
  })
  it('warms again after 24 hours', async () => {
    const { cache } = fakeCache()
    const fetchFn = makeFetch()
    await warmPages({ cache, fetchFn, now: T, base })
    expect(await warmPages({ cache, fetchFn, now: T + 25 * 3600e3, base })).toBe('warmed')
  })
  it('skips pages that answer with an error or no-store, keeps the rest', async () => {
    const { cache, keys } = fakeCache()
    const fetchFn = makeFetch(['/', '/etkinlikler/a', '/etkinlikler/b'], {
      '/etkinlikler/a': () => new Response('x', { status: 500 }),
      '/etkinlikler/b': () => new Response('x', { status: 200, headers: { 'Cache-Control': 'no-store' } }),
    })
    expect(await warmPages({ cache, fetchFn, now: T, base })).toBe('warmed')
    expect(keys()).toEqual(['https://x/', 'https://x/__gastro-warm-stamp', 'https://x/offline-urls.json'])
  })
  it('reports failed and writes no stamp when the list cannot be fetched', async () => {
    const { cache, keys } = fakeCache()
    const fetchFn = vi.fn(async () => {
      throw new TypeError('offline')
    }) as unknown as typeof fetch
    expect(await warmPages({ cache, fetchFn, now: T, base })).toBe('failed')
    expect(keys()).not.toContain('https://x/__gastro-warm-stamp')
  })
  it('reports failed when the list is not valid', async () => {
    const { cache, keys } = fakeCache()
    const fetchFn = vi.fn(async () => new Response('nope', { status: 200 })) as unknown as typeof fetch
    expect(await warmPages({ cache, fetchFn, now: T, base })).toBe('failed')
    expect(keys()).toEqual([])
  })
  it('never fetches admin, api or foreign addresses, even if the list names them', async () => {
    const { cache, keys } = fakeCache()
    const bad = ['/admin', '/admin/collections/events', '/api/users', '/api/media/file/a.jpg', 'https://evil.example/', '//evil.example/x', '/%2e%2e/admin', '/ADMIN/x', '/etkinlikler/ok']
    const fetchFn = makeFetch(bad)
    expect(await warmPages({ cache, fetchFn, now: T, base })).toBe('warmed')
    const fetched = vi.mocked(fetchFn).mock.calls.map(([u]) => String(u))
    expect(fetched.filter((u) => !u.endsWith('/offline-urls.json'))).toEqual(['https://x/etkinlikler/ok'])
    expect(keys().some((k) => /admin|api|evil/i.test(k))).toBe(false)
  })
})

describe('isWarmable', () => {
  it('accepts only same-origin public site paths', () => {
    expect(isWarmable('/', base)).toBe(true)
    expect(isWarmable('/etkinlikler/a', base)).toBe(true)
    for (const p of ['/admin', '/admin/x', '/api/x', '/apix', '//evil.com', 'https://evil.com/', 'https://x/', 'admin', '/next/preview', '/serwist/sw.js', '/a/../admin', '/a/%2e%2e/admin', '/.//admin', '/a/..//admin', '/a//b']) {
      expect(isWarmable(p, base), p).toBe(false)
    }
  })
  it('exposes the stamp name', () => expect(WARM_STAMP).toBe('/__gastro-warm-stamp'))
})
