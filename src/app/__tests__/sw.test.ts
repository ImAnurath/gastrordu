// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

// Entry limits are kept in IndexedDB, which Node lacks (they are tested in strategies.test.ts).
vi.mock('serwist', async (original) => ({ ...(await original<typeof import('serwist')>()), ExpirationPlugin: class {} }))

// Loads the real worker file with stand-ins for the service-worker globals and fires its listeners.

const O = 'https://gastroordu.com'

class FakeFetchEvent extends Event {}

type Listener = (event: never) => void
let listeners: Record<string, Listener[]>
let stores: Map<string, Map<string, Response>>
let fetchFn: ReturnType<typeof vi.fn>

const keyOf = (k: string | Request) => new URL(typeof k === 'string' ? k : k.url, O).href
function openCache(name: string) {
  const store = stores.get(name) ?? new Map<string, Response>()
  stores.set(name, store)
  return {
    match: async (k: string | Request) => store.get(keyOf(k))?.clone(),
    put: async (k: string | Request, r: Response) => void store.set(keyOf(k), r),
    delete: async (k: string | Request) => store.delete(keyOf(k)),
    keys: async () => [...store.keys()].map((u) => new Request(u)),
  }
}

/** Fires an event at the worker; resolves with what it answered once all its work is done. */
async function fire(type: string, props: Record<string, unknown> = {}) {
  const work: Promise<unknown>[] = []
  let answer: Promise<Response> | undefined
  const event = Object.assign(type === 'fetch' ? new FakeFetchEvent(type) : new Event(type), {
    ...props,
    waitUntil: (p: Promise<unknown>) => void work.push(p),
    respondWith: (p: Promise<Response>) => void (answer = p),
  })
  for (const listener of listeners[type] ?? []) listener(event as never)
  const res = await answer
  // As in the browser, background work that fails does not change the answer.
  while (work.length) await work.shift()!.catch(() => {})
  return res
}

beforeEach(async () => {
  listeners = {}
  stores = new Map()
  fetchFn = vi.fn(async (input: string | Request) => {
    const url = typeof input === 'string' ? input : input.url
    if (url.endsWith('/offline-urls.json')) return Response.json({ urls: ['/'], festival: null })
    return new Response(`network ${new URL(url).pathname}`)
  })
  const scope = {
    addEventListener: (type: string, fn: Listener) => void (listeners[type] ??= []).push(fn),
    skipWaiting: vi.fn(),
    clients: { claim: async () => {}, get: async () => ({ url: `${O}/` }) },
    caches: { open: async (name: string) => openCache(name), match: async (k: Request, o: { cacheName: string }) => openCache(o.cacheName).match(k) },
    location: new URL(`${O}/serwist/sw.js`),
    registration: { scope: `${O}/` },
    fetch: fetchFn,
    ExtendableEvent: Event,
    FetchEvent: FakeFetchEvent,
  }
  for (const [name, value] of Object.entries(scope)) vi.stubGlobal(name, value)
  vi.stubGlobal('self', { ...scope, __SW_MANIFEST: [{ url: `${O}/offline.html`, revision: 'r1' }] })
  vi.stubEnv('NODE_ENV', 'production') // Serwist's development mode logs every step and breaks its fallback answers.
  vi.resetModules()
  await import('../sw')
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe('the offline worker', () => {
  it('fetches nothing on activate, so the first visit is never held up', async () => {
    await fire('activate')
    expect(fetchFn).not.toHaveBeenCalled()
  })

  it('saves pages ahead when the page asks, one warm-up at a time', async () => {
    const ask = () => fire('message', { data: { type: 'gastro-warm' } })
    await Promise.all([ask(), ask()])
    expect(fetchFn.mock.calls.map(([u]) => u)).toEqual([`${O}/offline-urls.json`, `${O}/`])
    expect([...stores.get('gastro-pages')!.keys()]).toContain(`${O}/__gastro-warm-stamp`)
  })

  it('does not save what a CACHE_URLS message asks for', async () => {
    await fire('message', { data: { type: 'CACHE_URLS', payload: { urlsToCache: [`${O}/logo.png`] } } })
    expect(fetchFn).toHaveBeenCalledTimes(1)
    expect([...stores.values()].flatMap((s) => [...s.keys()])).toEqual([])
  })

  const visit = (path: string) => {
    const request = new Request(`${O}${path}`)
    Object.defineProperty(request, 'mode', { value: 'navigate' })
    Object.defineProperty(request, 'clone', { value: () => new Request(request.url) })
    return fire('fetch', { request, clientId: '' })
  }

  const saveOfflinePage = () =>
    openCache(`serwist-precache-v2-${O}/`).put('/offline.html?__WB_REVISION__=r1', new Response('offline page'))

  it('shows a CMS page with the slug "offline", not the offline page', async () => {
    await saveOfflinePage()
    expect(await (await visit('/offline'))!.text()).toBe('network /offline')
  })

  it('still finds the offline page for a page it cannot load', async () => {
    await saveOfflinePage()
    fetchFn.mockRejectedValue(new TypeError('Failed to fetch'))
    expect(await (await visit('/yeni'))!.text()).toBe('offline page')
  })

  // Typing changes the address to /arama?q=…, but the page itself is the same for every search.
  it('opens the saved search page whatever was searched', async () => {
    await saveOfflinePage()
    await visit('/arama')
    await visit('/arama?q=pide')
    expect([...stores.get('gastro-pages')!.keys()]).toEqual([`${O}/arama`])
    fetchFn.mockRejectedValue(new TypeError('Failed to fetch'))
    expect(await (await visit('/arama?q=findik'))!.text()).toMatch(/^network \/arama/)
    expect(await (await visit('/haberler?q=findik'))!.text()).toBe('offline page')
  })

  it('forgets a saved page once the server answers 404', async () => {
    await visit('/haberler/x')
    expect([...stores.get('gastro-pages')!.keys()]).toEqual([`${O}/haberler/x`])
    fetchFn.mockResolvedValue(new Response('yok', { status: 404 }))
    expect((await visit('/haberler/x'))!.status).toBe(404)
    expect([...stores.get('gastro-pages')!.keys()]).toEqual([])
  })
})
