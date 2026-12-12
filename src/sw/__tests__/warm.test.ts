// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { WARM_STAMP, buildIdOf, isWarmable, oneAtATime, warmPages } from '../warm'

const base = 'https://x'
const build = 'b1'
const T = 1_700_000_000_000

function fakeCache() {
  const store = new Map<string, Response>()
  const cache = {
    match: async (k: string) => store.get(k)?.clone(),
    put: async (k: string, r: Response) => void store.set(k, r),
  } as unknown as Cache
  return { cache, keys: () => [...store.keys()].sort(), store }
}

const json = (urls: string[]) => new Response(JSON.stringify({ urls, festival: '/etkinlikler/ordu-2027' }), { status: 200 })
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
    expect(await warmPages({ cache, fetchFn, now: T, base, build })).toBe('warmed')
    expect(keys()).toEqual(['https://x/', 'https://x/__gastro-warm-stamp', 'https://x/etkinlikler/ordu-2027', 'https://x/offline-urls.json'])
    expect(vi.mocked(fetchFn).mock.calls.every(([, init]) => (init as RequestInit).credentials === 'omit')).toBe(true)
  })
  it('does nothing within 24 hours of the last warm-up', async () => {
    const { cache } = fakeCache()
    const fetchFn = makeFetch()
    await warmPages({ cache, fetchFn, now: T, base, build })
    vi.mocked(fetchFn).mockClear()
    expect(await warmPages({ cache, fetchFn, now: T + 23 * 3600e3, base, build })).toBe('fresh')
    expect(fetchFn).not.toHaveBeenCalled()
  })
  it('warms again after 24 hours', async () => {
    const { cache } = fakeCache()
    const fetchFn = makeFetch()
    await warmPages({ cache, fetchFn, now: T, base, build })
    expect(await warmPages({ cache, fetchFn, now: T + 25 * 3600e3, base, build })).toBe('warmed')
  })
  // After a deploy the saved HTML names files the new worker no longer keeps.
  it('warms again at once when the stamp is from another build', async () => {
    const { cache } = fakeCache()
    const fetchFn = makeFetch()
    await warmPages({ cache, fetchFn, now: T, base, build })
    expect(await warmPages({ cache, fetchFn, now: T + 3600e3, base, build: 'b2' })).toBe('warmed')
    expect(await warmPages({ cache, fetchFn, now: T + 2 * 3600e3, base, build: 'b2' })).toBe('fresh')
  })
  it('treats a stamp in the old format (no build) as stale', async () => {
    const { cache, store } = fakeCache()
    store.set(`${base}${WARM_STAMP}`, new Response(String(T)))
    expect(await warmPages({ cache, fetchFn: makeFetch(), now: T + 1000, base, build })).toBe('warmed')
  })
  // Otherwise the browser's HTTP cache may hand back the HTML of the previous build.
  it('takes every page from the server, with a 10 second limit each', async () => {
    const timeout = vi.spyOn(AbortSignal, 'timeout')
    const fetchFn = makeFetch()
    await warmPages({ cache: fakeCache().cache, fetchFn, now: T, base, build })
    const inits = vi.mocked(fetchFn).mock.calls.map(([, init]) => init as RequestInit)
    expect(inits).toHaveLength(3)
    expect(inits.every((i) => i.cache === 'no-store' && i.signal instanceof AbortSignal)).toBe(true)
    expect(timeout.mock.calls).toEqual([[10_000], [10_000], [10_000]])
    timeout.mockRestore()
  })
  it('skips pages that answer with an error or no-store, keeps the rest, and writes no stamp', async () => {
    const { cache, keys } = fakeCache()
    const fetchFn = makeFetch(['/', '/etkinlikler/a', '/etkinlikler/b'], {
      '/etkinlikler/a': () => new Response('x', { status: 500 }),
      '/etkinlikler/b': () => new Response('x', { status: 200, headers: { 'Cache-Control': 'no-store' } }),
    })
    expect(await warmPages({ cache, fetchFn, now: T, base, build })).toBe('failed')
    expect(keys()).toEqual(['https://x/', 'https://x/offline-urls.json'])
  })
  it('tries again on the next call after a partial failure', async () => {
    const { cache, keys } = fakeCache()
    let down = true
    const fetchFn = makeFetch(undefined, {
      '/etkinlikler/ordu-2027': () => {
        if (down) throw new TypeError('timeout')
        return new Response('ok')
      },
    })
    expect(await warmPages({ cache, fetchFn, now: T, base, build })).toBe('failed')
    expect(keys()).not.toContain('https://x/__gastro-warm-stamp')
    down = false
    expect(await warmPages({ cache, fetchFn, now: T + 1000, base, build })).toBe('warmed')
    expect(keys()).toContain('https://x/etkinlikler/ordu-2027')
    expect(await warmPages({ cache, fetchFn, now: T + 2000, base, build })).toBe('fresh')
  })
  it('reports failed and writes no stamp when the list cannot be fetched', async () => {
    const { cache, keys } = fakeCache()
    const fetchFn = vi.fn(async () => {
      throw new TypeError('offline')
    }) as unknown as typeof fetch
    expect(await warmPages({ cache, fetchFn, now: T, base, build })).toBe('failed')
    expect(keys()).not.toContain('https://x/__gastro-warm-stamp')
  })
  it('reports failed when the list is not valid', async () => {
    const { cache, keys } = fakeCache()
    const fetchFn = vi.fn(async () => new Response('nope', { status: 200 })) as unknown as typeof fetch
    expect(await warmPages({ cache, fetchFn, now: T, base, build })).toBe('failed')
    expect(keys()).toEqual([])
  })
  it('never fetches admin, api or foreign addresses, even if the list names them', async () => {
    const { cache, keys } = fakeCache()
    const bad = ['/admin', '/admin/collections/events', '/api/users', '/api/media/file/a.jpg', 'https://evil.example/', '//evil.example/x', '/%2e%2e/admin', '/ADMIN/x', '/etkinlikler/ok']
    const fetchFn = makeFetch(bad)
    expect(await warmPages({ cache, fetchFn, now: T, base, build })).toBe('warmed')
    const fetched = vi.mocked(fetchFn).mock.calls.map(([u]) => String(u))
    expect(fetched.filter((u) => !u.endsWith('/offline-urls.json'))).toEqual(['https://x/etkinlikler/ok'])
    expect(keys().some((k) => /admin|api|evil/i.test(k))).toBe(false)
  })
})

describe('oneAtATime', () => {
  it('does not start a second run while one is going, and starts a new one afterwards', async () => {
    const ends: (() => void)[] = []
    const run = vi.fn(() => new Promise<void>((resolve) => ends.push(resolve)))
    const go = oneAtATime(run)
    const both = Promise.all([go(), go()])
    expect(run).toHaveBeenCalledTimes(1)
    ends[0]()
    await both
    void go()
    expect(run).toHaveBeenCalledTimes(2)
  })
  it('never rejects, and a failed run does not block the next', async () => {
    const run = vi.fn().mockRejectedValue(new Error('x'))
    const go = oneAtATime(run)
    await expect(go()).resolves.toBeUndefined()
    await go()
    expect(run).toHaveBeenCalledTimes(2)
  })
})

describe('buildIdOf', () => {
  const entries = [{ url: '/_next/static/chunks/a.js', revision: null }, { url: '/offline.html', revision: 'r1' }, '/x.js']
  it('is short, stable and does not depend on the order', () => {
    expect(buildIdOf(entries)).toMatch(/^[0-9a-z]{1,8}$/)
    expect(buildIdOf([...entries].reverse())).toBe(buildIdOf(entries))
  })
  it('changes when a file name or a revision changes', () => {
    const ids = [
      buildIdOf(entries),
      buildIdOf([{ url: '/_next/static/chunks/b.js', revision: null }, ...entries.slice(1)]),
      buildIdOf([entries[0], { url: '/offline.html', revision: 'r2' }, entries[2]]),
      buildIdOf([]),
    ]
    expect(new Set(ids).size).toBe(4)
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
