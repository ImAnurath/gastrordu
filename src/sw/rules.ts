import type { RouteHandlerObject, SerwistPlugin } from 'serwist'
import { markOfflineCopy } from './offline-copy'

// What the offline worker does with each request. Pure: no service-worker globals, so it is
// unit-tested directly. Visitors only (user rule): nothing from the admin or the API is ever
// saved, not even for a logged-in admin. The one exception is public photo files.

export const PAGES_CACHE = 'gastro-pages'
export const STATIC_CACHE = 'gastro-static'
export const IMAGES_CACHE = 'gastro-images'

export type RequestKind = 'page' | 'rsc' | 'static' | 'image' | 'ignore'

type RequestLike = { url: string; method: string; mode?: string; destination?: string; headers: Headers }

const PHOTOS = '/api/media/file/'
const STATIC_PREFIXES = ['/_next/static/', '/icons/']
const STATIC_FILES = ['/logo.png', '/manifest.webmanifest', '/favicon.ico', '/icon.png']

const isAdminPath = (pathname: string) => pathname.startsWith('/admin')

function isIgnoredPath(pathname: string): boolean {
  if (isAdminPath(pathname)) return true
  if (pathname.startsWith('/api')) return !pathname.startsWith(PHOTOS)
  return pathname.startsWith('/next/') || pathname.startsWith('/serwist/')
}

export function classifyRequest(req: RequestLike, origin: string, r2Origin: string): RequestKind {
  if (req.method !== 'GET') return 'ignore'
  const url = new URL(req.url)
  if (url.origin !== origin) return r2Origin && url.origin === r2Origin ? 'image' : 'ignore'
  const { pathname } = url
  if (isIgnoredPath(pathname)) return 'ignore'
  // Media files are photos only when an <img> asks for them; a PDF or photo opened as a page is not saved.
  if (pathname.startsWith(PHOTOS)) return req.destination === 'image' ? 'image' : 'ignore'
  // <Link> prefetches: a new _rsc hash per router state, almost never usable offline.
  if (req.headers.has('Next-Router-Prefetch') || req.headers.has('Next-Router-Segment-Prefetch')) return 'ignore'
  if (req.headers.get('RSC') === '1') return 'rsc'
  if (req.mode === 'navigate') return 'page'
  if (STATIC_PREFIXES.some((p) => pathname.startsWith(p)) || STATIC_FILES.includes(pathname)) return 'static'
  if (pathname === '/_next/image') return 'image'
  return 'ignore'
}

/** Only status-200, readable answers that the server allows to be stored (drafts send `no-store`). */
export function isCacheableResponse(res: Response): boolean {
  return res.status === 200 && res.type !== 'opaque' && !/no-store|private/i.test(res.headers.get('Cache-Control') ?? '')
}

/** Lets a strategy save an answer only when `isCacheableResponse` allows it. */
export const cacheableOnly: SerwistPlugin = {
  cacheWillUpdate: async ({ response }) => (isCacheableResponse(response) ? response : null),
}

/**
 * The address a page is saved under. The search page is the same for every ?q= and changes its
 * address while the visitor types, so it has one copy; every other page keeps its full address.
 */
export function pageCacheKey(request: Request): Request | string {
  const url = new URL(request.url)
  return request.mode === 'navigate' && url.pathname === '/arama' ? url.origin + url.pathname : request
}

export type PagesOptions = {
  offlinePage: () => Promise<Response | undefined>
  /** The cache of saved pages, for deleting a page the server no longer has. */
  pagesCache: () => Promise<Cache>
}

/**
 * For pages and RSC answers (network first). A 5xx counts as a failure, so a saved copy is
 * served instead; with no saved copy, the visitor gets that 5xx, or the offline page when
 * a page load got no answer at all.
 */
export function pagesPlugin(opts: PagesOptions): SerwistPlugin {
  const serverErrors = new Map<string, Response>()
  return {
    // The browser's HTTP cache must never answer for the server. Next marks static pages
    // `stale-while-revalidate`, so that cache would (1) give an unmarked old copy when the server
    // is down, skipping the saved copy, and (2) show an editor the published page on the first
    // draft preview. `no-cache` did not stop (2) in Chrome; `no-store` does.
    requestWillFetch: async ({ request }) => new Request(request, { cache: 'no-store' }),
    fetchDidSucceed: async ({ request, response }) => {
      if (response.status >= 500) {
        serverErrors.set(request.url, response)
        throw new Error(`Server answered ${response.status}`)
      }
      serverErrors.delete(request.url)
      if (response.status === 404 || response.status === 410) {
        // Unpublished: forget the page, its RSC answers (?_rsc=) included. A cache error is
        // swallowed, or the saved copy would be shown in place of this answer.
        await opts
          .pagesCache()
          .then((cache) => cache.delete(request.url, { ignoreSearch: true, ignoreVary: true }))
          .catch(() => {})
      }
      return response
    },
    cacheKeyWillBeUsed: async ({ request }) => pageCacheKey(request),
    cacheWillUpdate: cacheableOnly.cacheWillUpdate,
    cachedResponseWillBeUsed: async ({ cachedResponse }) => (cachedResponse ? markOfflineCopy(cachedResponse) : cachedResponse),
    handlerDidError: async ({ request }) => {
      const serverError = serverErrors.get(request.url)
      serverErrors.delete(request.url)
      if (serverError) return serverError
      if (request.mode === 'navigate') {
        const offline = await opts.offlinePage()
        if (offline) return offline
      }
      return Response.error()
    },
    // A 5xx answered from the cache is never needed again.
    handlerDidComplete: async ({ request }) => {
      serverErrors.delete(request.url)
    },
  }
}

/** A page that is in the admin, or that the worker can't find (fail closed). */
export function isAdminClient(clientUrl: string | undefined): boolean {
  return clientUrl === undefined || isAdminPath(new URL(clientUrl).pathname)
}

/**
 * Wraps a caching rule so that files an admin page asks for (shared JS, CSS, fonts, photos)
 * go straight to the network and are never saved. Page loads have no client yet and are
 * classified by URL alone. Serwist also runs the rules for `CACHE_URLS` messages, which have no
 * client to check, so anything that is not a fetch event is never saved.
 */
export function visitorsOnly(
  handler: RouteHandlerObject,
  clientUrl: (clientId: string) => Promise<string | undefined>,
  fetchFn: typeof fetch = fetch,
): RouteHandlerObject {
  return {
    handle: async (options) => {
      if (options.event.type !== 'fetch') return fetchFn(options.request)
      const { clientId } = options.event as { clientId?: string }
      if (clientId && isAdminClient(await clientUrl(clientId))) return fetchFn(options.request)
      return handler.handle(options)
    },
  }
}
