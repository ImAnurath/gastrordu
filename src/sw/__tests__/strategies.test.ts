// @vitest-environment node
import { ExpirationPlugin, type SerwistPlugin } from 'serwist'
import { describe, expect, it } from 'vitest'
import { PAGES_CACHE, STATIC_CACHE } from '../rules'
import { PAGES_LIMIT, STATIC_LIMIT, filesStrategy, pagesStrategy } from '../strategies'

const MONTH = 30 * 24 * 3600
const expiration = (plugins: SerwistPlugin[]) => {
  const found = plugins.filter((p) => p instanceof ExpirationPlugin)
  expect(found).toHaveLength(1)
  return (found[0] as unknown as { _config: object })._config
}

describe('pagesStrategy', () => {
  it('caps the pages cache at 60 entries for 30 days, and keeps the page rules', () => {
    expect(PAGES_LIMIT).toEqual({ maxEntries: 60, maxAgeSeconds: MONTH })
    const s = pagesStrategy({ offlinePage: async () => undefined, pagesCache: async () => ({}) as Cache })
    expect(s.cacheName).toBe(PAGES_CACHE)
    expect(expiration(s.plugins)).toMatchObject(PAGES_LIMIT)
    // pagesPlugin: 5xx fallback, cacheable-only saves, offline mark.
    expect(s.plugins.some((p) => p.fetchDidSucceed && p.handlerDidError && p.cachedResponseWillBeUsed)).toBe(true)
  })
})

describe('filesStrategy', () => {
  it('caps the files cache at 120 entries for 30 days, saving only cacheable answers', async () => {
    expect(STATIC_LIMIT).toEqual({ maxEntries: 120, maxAgeSeconds: MONTH })
    const s = filesStrategy()
    expect(s.cacheName).toBe(STATIC_CACHE)
    expect(expiration(s.plugins)).toMatchObject(STATIC_LIMIT)
    const saver = s.plugins.find((p) => p.cacheWillUpdate)!
    expect(await saver.cacheWillUpdate!({ response: new Response('x', { status: 404 }) } as never)).toBeNull()
  })
})
