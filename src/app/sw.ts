/// <reference lib="webworker" />
import type { PrecacheEntry, SerwistGlobalConfig, StrategyHandler } from 'serwist'
import { ExpirationPlugin, Serwist, Strategy } from 'serwist'
import { fetchImage, transparentImageResponse } from '@/sw/images'
import { IMAGES_CACHE, PAGES_CACHE, type RequestKind, cacheableOnly, classifyRequest, visitorsOnly } from '@/sw/rules'
import { filesStrategy, pagesStrategy } from '@/sw/strategies'
import { buildIdOf, oneAtATime, warmPages } from '@/sw/warm'

// The offline worker, bundled by the Serwist route into /serwist/sw.js. Visitors only:
// the precache list holds public site chunks and public files, never admin ones, and the
// runtime rules below never save admin pages, admin files or API answers (photos aside).

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined
  }
}

declare const self: ServiceWorkerGlobalScope

// Defined at bundle time by the Serwist route ('' when R2 is not set up).
const R2_ORIGIN = process.env.R2_ORIGIN ?? ''

const kindOf = (request: Request): RequestKind => classifyRequest(request, self.location.origin, R2_ORIGIN)
const clientUrl = async (clientId: string) => (await self.clients.get(clientId))?.url

// Cache first; on a miss, fetch (R2 in CORS mode, see fetchImage) and save only cacheable answers.
class ImageStrategy extends Strategy {
  protected async _handle(request: Request, handler: StrategyHandler): Promise<Response> {
    const cached = await handler.cacheMatch(request)
    if (cached) return cached
    const { response, cacheable } = await fetchImage(request, R2_ORIGIN, (input) => handler.fetch(input as RequestInfo))
    if (cacheable) handler.waitUntil(handler.cachePut(request, response.clone()))
    return response
  }
}

const pages = pagesStrategy({
  offlinePage: (): Promise<Response | undefined> => serwist.matchPrecache('/offline.html'),
  pagesCache: () => caches.open(PAGES_CACHE),
})

const files = filesStrategy()

const images = new ImageStrategy({
  cacheName: IMAGES_CACHE,
  plugins: [
    cacheableOnly,
    new ExpirationPlugin({ maxEntries: 150, maxAgeSeconds: 30 * 24 * 3600 }),
    { handlerDidError: async () => transparentImageResponse() },
  ],
})

const manifest = self.__SW_MANIFEST

const serwist = new Serwist({
  precacheEntries: manifest,
  // Otherwise a request for /offline (a possible CMS page) is answered with /offline.html.
  precacheOptions: { cleanURLs: false },
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: false,
  // Anything classified 'ignore' matches no rule, so the browser handles it untouched.
  runtimeCaching: [
    { matcher: ({ request }) => ['page', 'rsc'].includes(kindOf(request)), handler: visitorsOnly(pages, clientUrl) },
    { matcher: ({ request }) => kindOf(request) === 'static', handler: visitorsOnly(files, clientUrl) },
    { matcher: ({ request }) => kindOf(request) === 'image', handler: visitorsOnly(images, clientUrl) },
  ],
})

serwist.addEventListeners()

// Saves the home page and the current festival ahead (at most once a day per build; see warmPages).
// Only when the page asks: work done on `activate` would hold up the page's own requests.
const build = buildIdOf(manifest ?? [])
const warm = oneAtATime(async () =>
  warmPages({ cache: await caches.open(PAGES_CACHE), fetchFn: fetch, now: Date.now(), base: self.location.origin, build }),
)
self.addEventListener('message', (event) => {
  if ((event.data as { type?: string } | null)?.type === 'gastro-warm') event.waitUntil(warm())
})
