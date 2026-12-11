import type { MetadataRoute } from 'next'
import { listSitemapEntries } from '@/lib/cms'
import { siteUrl } from '@/lib/site-url'

export const revalidate = 3600

const STATIC_PATHS = ['/', '/etkinlikler', '/haberler']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl()
  let entries: { path: string; updatedAt: string }[] = []
  try {
    entries = await listSitemapEntries()
  } catch (err) {
    // At runtime, throw: Next keeps serving the last good sitemap and retries on the
    // next request (a static-only fallback would be cached for the full hour).
    if (process.env.NEXT_PHASE !== 'phase-production-build') throw err
    // No database at build time: ship the static routes rather than fail the build.
    console.error('[sitemap] entries unavailable:', err instanceof Error ? err.message : err)
  }
  const seen = new Set<string>()
  const out: MetadataRoute.Sitemap = []
  const add = (path: string, lastModified?: string) => {
    if (seen.has(path)) return
    seen.add(path)
    out.push({ url: `${base}${path}`, ...(lastModified ? { lastModified } : {}) })
  }
  for (const e of entries) if (STATIC_PATHS.includes(e.path)) add(e.path, e.updatedAt)
  for (const p of STATIC_PATHS) add(p)
  for (const e of entries) add(e.path, e.updatedAt)
  return out
}
