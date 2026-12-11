import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const listSitemapEntries = vi.hoisted(() => vi.fn())
vi.mock('@/lib/cms', () => ({ listSitemapEntries }))

import sitemap from '../sitemap'

describe('sitemap', () => {
  beforeEach(() => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'http://localhost:3000')
    listSitemapEntries.mockReset()
  })

  afterEach(() => vi.unstubAllEnvs())

  it('lists static routes and entries as absolute urls without duplicates', async () => {
    listSitemapEntries.mockResolvedValue([
      { path: '/', updatedAt: '2026-01-01T00:00:00.000Z' },
      { path: '/etkinlikler/x', updatedAt: '2026-01-02T00:00:00.000Z' },
    ])
    const urls = (await sitemap()).map((e) => e.url)
    expect(urls).toContain('http://localhost:3000/etkinlikler/x')
    expect(urls).toContain('http://localhost:3000/haberler')
    expect(urls.filter((u) => u === 'http://localhost:3000/')).toHaveLength(1)
    expect(new Set(urls).size).toBe(urls.length)
  })

  it('at build time, falls back to static routes when the database is unreachable', async () => {
    vi.stubEnv('NEXT_PHASE', 'phase-production-build')
    listSitemapEntries.mockRejectedValue(new Error('db down'))
    const urls = (await sitemap()).map((e) => e.url)
    expect(urls).toEqual([
      'http://localhost:3000/',
      'http://localhost:3000/etkinlikler',
      'http://localhost:3000/haberler',
    ])
  })

  it('at runtime, throws when the database is unreachable, so the last good sitemap stays cached', async () => {
    listSitemapEntries.mockRejectedValue(new Error('db down'))
    await expect(sitemap()).rejects.toThrow('db down')
  })
})
