import { CacheFirst, ExpirationPlugin, NetworkFirst } from 'serwist'
import { PAGES_CACHE, STATIC_CACHE, cacheableOnly, pagesPlugin } from './rules'

// The worker's page and file strategies, built here (no service-worker globals) so their
// limits are unit-tested.

const MONTH = 30 * 24 * 3600

/** Pages and RSC answers: enough for a festival visit, old ones dropped. */
export const PAGES_LIMIT = { maxEntries: 60, maxAgeSeconds: MONTH }
/** Site files: hashed chunks change every deploy, so old ones must not pile up. */
export const STATIC_LIMIT = { maxEntries: 120, maxAgeSeconds: MONTH }

export function pagesStrategy(opts: { offlinePage: () => Promise<Response | undefined> }): NetworkFirst {
  return new NetworkFirst({
    cacheName: PAGES_CACHE,
    networkTimeoutSeconds: 3,
    plugins: [pagesPlugin(opts), new ExpirationPlugin(PAGES_LIMIT)],
  })
}

export function filesStrategy(): CacheFirst {
  return new CacheFirst({ cacheName: STATIC_CACHE, plugins: [cacheableOnly, new ExpirationPlugin(STATIC_LIMIT)] })
}
