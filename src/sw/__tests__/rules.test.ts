// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { cacheableOnly, classifyRequest, isAdminClient, isCacheableResponse, pagesPlugin, visitorsOnly } from '../rules'

const O = 'https://gastroordu.com', R2 = 'https://media.example.com'
const req = (url: string, init: Partial<{ method: string; mode: string; destination: string; headers: Record<string, string> }> = {}) =>
  ({ url, method: init.method ?? 'GET', mode: init.mode, destination: init.destination, headers: new Headers(init.headers) })

// A pages cache with no saved entries, for tests that are not about deleting.
const emptyCache = async () => ({ delete: async () => false }) as unknown as Cache

// Request.mode can't be 'navigate' from a constructor; the worker sees it on real page loads.
function navRequest(url: string) {
  const request = new Request(url)
  Object.defineProperty(request, 'mode', { value: 'navigate' })
  return request
}

describe('classifyRequest', () => {
  it.each([
    [req(`${O}/etkinlikler/x`, { mode: 'navigate', destination: 'document' }), 'page'],
    [req(`${O}/etkinlikler/x?_rsc=1`, { headers: { RSC: '1' } }), 'rsc'],
    [req(`${O}/_next/static/chunks/a.js`), 'static'],
    [req(`${O}/_next/static/media/font.woff2`), 'static'],
    [req(`${O}/logo.png`), 'static'],
    [req(`${O}/api/media/file/a.jpg`, { destination: 'image' }), 'image'],
    [req(`${O}/_next/image?url=%2Fa.jpg&w=640&q=75`, { destination: 'image' }), 'image'],
    [req(`${R2}/bucket/a.jpg`, { destination: 'image' }), 'image'],
    [req(`${O}/admin`, { mode: 'navigate', destination: 'document' }), 'ignore'],
    [req(`${O}/admin/collections/events`), 'ignore'],
    [req(`${O}/api/events`), 'ignore'],
    [req(`${O}/next/hata-bildir`, { method: 'POST' }), 'ignore'],
    [req(`${O}/next/preview?slug=x`, { mode: 'navigate', destination: 'document' }), 'ignore'],
    [req(`${O}/serwist/sw.js`), 'ignore'],
    [req(`https://www.youtube-nocookie.com/embed/x`, { destination: 'iframe' }), 'ignore'],
  ])('classifies %s', (r, kind) => expect(classifyRequest(r, O, R2)).toBe(kind))

  it.each([
    [req(`${O}/icons/icon-192.png`), 'static'],
    [req(`${O}/manifest.webmanifest`), 'static'],
    [req(`${O}/favicon.ico`), 'static'],
    [req(`${O}/icon.png`), 'static'],
    [req(`${O}/hakkimizda`), 'ignore'],
  ])('classifies other files: %s', (r, kind) => expect(classifyRequest(r, O, R2)).toBe(kind))

  // <Link> prefetches use a different _rsc hash per router state and are almost never usable
  // offline; saving them only fills the pages cache.
  it.each([
    req(`${O}/etkinlikler?_rsc=abc`, { headers: { RSC: '1', 'Next-Router-Prefetch': '1' } }),
    req(`${O}/etkinlikler?_rsc=abc`, { headers: { RSC: '1', 'Next-Router-Segment-Prefetch': '/_tree' } }),
  ])('ignores RSC prefetches: %s', (r) => expect(classifyRequest(r, O, R2)).toBe('ignore'))

  it('keeps a real (non-prefetch) RSC request', () => {
    expect(classifyRequest(req(`${O}/etkinlikler?_rsc=abc`, { headers: { RSC: '1', 'Next-Router-State-Tree': 'x' } }), O, R2)).toBe('rsc')
  })

  // A PDF or photo opened as a page must not land in the pages cache; only <img> loads are photos.
  it.each([
    req(`${O}/api/media/file/program.pdf`, { mode: 'navigate', destination: 'document' }),
    req(`${O}/api/media/file/a.jpg`, { mode: 'navigate', destination: 'document' }),
    req(`${O}/api/media/file/a.jpg`, { headers: { RSC: '1' } }),
    req(`${O}/api/media/file/program.pdf`),
  ])('never treats a media file as a page: %s', (r) => expect(classifyRequest(r, O, R2)).toBe('ignore'))

  it('ignores R2 photos when no R2 origin is set, and look-alike hosts', () => {
    expect(classifyRequest(req(`${R2}/bucket/a.jpg`, { destination: 'image' }), O, '')).toBe('ignore')
    expect(classifyRequest(req(`${R2}.evil.test/a.jpg`, { destination: 'image' }), O, R2)).toBe('ignore')
  })

  // Visitors only (user rule): nothing from the admin or the API is ever handled, even
  // when it looks like a page load, an RSC request or a file.
  it.each([
    req(`${O}/admin/login`, { mode: 'navigate', destination: 'document' }),
    req(`${O}/admin/collections/events/1?_rsc=1`, { headers: { RSC: '1' } }),
    req(`${O}/admin/blocks/hero.webp`, { destination: 'image' }),
    req(`${O}/api/users/me`),
    req(`${O}/api/users/me`, { headers: { RSC: '1' } }),
    req(`${O}/api/events?draft=true`, { mode: 'navigate', destination: 'document' }),
    req(`${O}/api/media`, { destination: 'image' }),
    req(`${O}/api/media/a.jpg`, { destination: 'image' }),
    req(`${O}/api`),
    req(`${O}/api/media/file/a.jpg`, { method: 'POST' }),
    req(`${O}/api/media/file/a.jpg`, { method: 'DELETE' }),
    req(`${O}/etkinlikler/x`, { method: 'POST', mode: 'navigate', destination: 'document' }),
    req(`${O}/next/exit-preview`, { mode: 'navigate', destination: 'document' }),
  ])('sends admin, API and write requests straight to the network: %s', (r) => {
    expect(classifyRequest(r, O, R2)).toBe('ignore')
  })
})

describe('isCacheableResponse', () => {
  it('never caches draft, private or failed answers', () => {
    expect(isCacheableResponse(new Response('x', { status: 200 }))).toBe(true)
    expect(isCacheableResponse(new Response('x', { status: 200, headers: { 'Cache-Control': 'private, no-cache, no-store, max-age=0, must-revalidate' } }))).toBe(false)
    expect(isCacheableResponse(new Response('x', { status: 500 }))).toBe(false)
    expect(isCacheableResponse(new Response('x', { status: 404 }))).toBe(false)
  })

  it('never caches a private-only or no-store-only answer', () => {
    expect(isCacheableResponse(new Response('x', { headers: { 'Cache-Control': 'private' } }))).toBe(false)
    expect(isCacheableResponse(new Response('x', { headers: { 'Cache-Control': 'no-store' } }))).toBe(false)
    expect(isCacheableResponse(new Response('x', { headers: { 'Cache-Control': 's-maxage=60, stale-while-revalidate' } }))).toBe(true)
  })

  it('cacheableOnly keeps only cacheable answers', async () => {
    const ok = new Response('x')
    expect(await cacheableOnly.cacheWillUpdate!({ response: ok } as never)).toBe(ok)
    expect(await cacheableOnly.cacheWillUpdate!({ response: new Response('x', { status: 404 }) } as never)).toBeNull()
  })
})

describe('pagesPlugin', () => {
  it('turns a 5xx into a cache fallback, and returns that 5xx when nothing is cached', async () => {
    const p = pagesPlugin({ offlinePage: async () => new Response('offline'), pagesCache: emptyCache })
    const request = new Request('https://gastroordu.com/etkinlikler/x', { mode: 'same-origin' })
    const res503 = new Response('down', { status: 503 })
    await expect(p.fetchDidSucceed!({ request, response: res503 } as never)).rejects.toThrow()
    const out = await p.handlerDidError!({ request, error: new Error('5xx') } as never)
    expect(out?.status).toBe(503)
  })

  it('shows the offline page for a page load that failed without a server answer', async () => {
    const p = pagesPlugin({ offlinePage: async () => new Response('offline'), pagesCache: emptyCache })
    const out = await p.handlerDidError!({ request: navRequest('https://gastroordu.com/yeni'), error: new TypeError('Failed to fetch') } as never)
    expect(await out!.text()).toBe('offline')
  })

  it('returns a network error for a failed RSC request with nothing cached', async () => {
    const p = pagesPlugin({ offlinePage: async () => new Response('offline'), pagesCache: emptyCache })
    const out = await p.handlerDidError!({ request: new Request(`${O}/yeni?_rsc=1`), error: new TypeError('Failed to fetch') } as never)
    expect(out?.type).toBe('error')
  })

  it('passes a good answer through and forgets an earlier 5xx for that URL', async () => {
    const p = pagesPlugin({ offlinePage: async () => new Response('offline'), pagesCache: emptyCache })
    const request = navRequest(`${O}/etkinlikler/x`)
    await expect(p.fetchDidSucceed!({ request, response: new Response('down', { status: 502 }) } as never)).rejects.toThrow()
    const ok = new Response('ok')
    expect(await p.fetchDidSucceed!({ request, response: ok } as never)).toBe(ok)
    const out = await p.handlerDidError!({ request, error: new TypeError('Failed to fetch') } as never)
    expect(await out!.text()).toBe('offline')
  })

  it('forgets a 5xx once the request is complete (served from the cache)', async () => {
    const p = pagesPlugin({ offlinePage: async () => new Response('offline'), pagesCache: emptyCache })
    const request = navRequest(`${O}/etkinlikler/x`)
    await expect(p.fetchDidSucceed!({ request, response: new Response('down', { status: 500 }) } as never)).rejects.toThrow()
    await p.handlerDidComplete!({ request } as never)
    const out = await p.handlerDidError!({ request, error: new TypeError('Failed to fetch') } as never)
    expect(await out!.text()).toBe('offline')
  })

  // Next sends `stale-while-revalidate` for static pages, so the browser's own HTTP cache would
  // answer the worker's "network" fetch with an old copy when the server is down: the page then
  // shows without the offline-copy mark. And an editor's first draft preview of a page seen before
  // would show the published version from that cache. `no-cache` was not enough in Chrome (live check).
  it('never lets the browser HTTP cache answer for the server', async () => {
    const p = pagesPlugin({ offlinePage: async () => undefined, pagesCache: emptyCache })
    const out = await p.requestWillFetch!({ request: new Request(`${O}/etkinlikler`) } as never)
    expect(out.url).toBe(`${O}/etkinlikler`)
    expect(out.cache).toBe('no-store')
  })

  describe('a page the server no longer has', () => {
    const run = async (status: number, url = `${O}/haberler/x`) => {
      const del = vi.fn().mockResolvedValue(true)
      const p = pagesPlugin({ offlinePage: async () => undefined, pagesCache: async () => ({ delete: del }) as unknown as Cache })
      const response = new Response('x', { status })
      const out = await Promise.resolve(p.fetchDidSucceed!({ request: new Request(url), response } as never)).catch(() => 'threw')
      return { del, out, response }
    }

    it.each([404, 410])('a %s deletes its saved copies (HTML and RSC) and still shows the answer', async (status) => {
      for (const url of [`${O}/haberler/x`, `${O}/haberler/x?_rsc=abc`]) {
        const { del, out, response } = await run(status, url)
        expect(del).toHaveBeenCalledTimes(1)
        // Any ?_rsc= hash, and whatever router headers the copy was saved with (Next sends `Vary`).
        expect(del).toHaveBeenCalledWith(url, { ignoreSearch: true, ignoreVary: true })
        expect(out).toBe(response)
      }
    })

    it.each([200, 500, 502, 503])('a %s deletes nothing', async (status) => {
      expect((await run(status)).del).not.toHaveBeenCalled()
    })

    it('still shows the 404 when the cache cannot be opened', async () => {
      const p = pagesPlugin({ offlinePage: async () => undefined, pagesCache: async () => Promise.reject(new Error('no cache')) })
      const response = new Response('x', { status: 404 })
      expect(await p.fetchDidSucceed!({ request: new Request(`${O}/haberler/x`), response } as never)).toBe(response)
    })
  })

  it('keeps only cacheable answers', async () => {
    const p = pagesPlugin({ offlinePage: async () => undefined, pagesCache: emptyCache })
    const ok = new Response('x')
    expect(await p.cacheWillUpdate!({ response: ok } as never)).toBe(ok)
    const draft = new Response('x', { headers: { 'Cache-Control': 'private, no-cache, no-store, max-age=0, must-revalidate' } })
    expect(await p.cacheWillUpdate!({ response: draft } as never)).toBeNull()
  })

  it('marks HTML served from the cache', async () => {
    const p = pagesPlugin({ offlinePage: async () => undefined, pagesCache: emptyCache })
    const cachedResponse = new Response('<html><head></head></html>', { headers: { 'content-type': 'text/html' } })
    const out: Response = await p.cachedResponseWillBeUsed!({ cachedResponse } as never)
    expect(await out.text()).toContain('gastro-offline-copy')
    expect(await p.cachedResponseWillBeUsed!({ cachedResponse: undefined } as never)).toBeUndefined()
  })
})

describe('visitors only', () => {
  it('treats admin pages and unknown clients as admin', () => {
    expect(isAdminClient(`${O}/admin`)).toBe(true)
    expect(isAdminClient(`${O}/admin/collections/events`)).toBe(true)
    expect(isAdminClient(undefined)).toBe(true)
    expect(isAdminClient(`${O}/etkinlikler/x`)).toBe(false)
    expect(isAdminClient(`${O}/`)).toBe(false)
  })

  const setup = (clientUrl: string | undefined) => {
    const handle = vi.fn().mockResolvedValue(new Response('from handler'))
    const fetchFn = vi.fn().mockResolvedValue(new Response('from network'))
    const wrapped = visitorsOnly({ handle }, async () => clientUrl, fetchFn)
    return { handle, fetchFn, wrapped }
  }
  const run = (wrapped: ReturnType<typeof visitorsOnly>, clientId: string | undefined, type = 'fetch') => {
    const request = new Request(`${O}/_next/static/chunks/admin.js`)
    return wrapped.handle({ request, url: new URL(request.url), event: { type, clientId } } as never)
  }

  it('never saves a file an admin page asked for (its JS, CSS or fonts): straight to the network', async () => {
    const { handle, fetchFn, wrapped } = setup(`${O}/admin/collections/events`)
    expect(await (await run(wrapped, 'c1')).text()).toBe('from network')
    expect(handle).not.toHaveBeenCalled()
    expect(fetchFn).toHaveBeenCalledTimes(1)
  })

  it('goes to the network when the asking page is unknown', async () => {
    const { handle, fetchFn, wrapped } = setup(undefined)
    await run(wrapped, 'gone')
    expect(handle).not.toHaveBeenCalled()
    expect(fetchFn).toHaveBeenCalledTimes(1)
  })

  // Serwist always listens for `CACHE_URLS` messages; a message event has no clientId, so the
  // admin check cannot run on it.
  it('never saves what a message asks for: straight to the network', async () => {
    const { handle, fetchFn, wrapped } = setup(`${O}/`)
    expect(await (await run(wrapped, undefined, 'message')).text()).toBe('from network')
    expect(handle).not.toHaveBeenCalled()
    expect(fetchFn).toHaveBeenCalledTimes(1)
  })

  it('uses the caching rule for a visitor page, and for page loads (no client yet)', async () => {
    const site = setup(`${O}/etkinlikler/x`)
    expect(await (await run(site.wrapped, 'c2')).text()).toBe('from handler')
    expect(site.fetchFn).not.toHaveBeenCalled()
    const nav = setup(undefined)
    expect(await (await run(nav.wrapped, '')).text()).toBe('from handler')
    expect(nav.fetchFn).not.toHaveBeenCalled()
  })
})
