import { isCacheableResponse } from './rules'

// Saves the home page and the current festival's page after load, so they open offline.
// Visitors only (user rule): every address is checked to be a same-origin public site path
// before it is fetched, so nothing under /admin or /api can ever be saved this way.

export const WARM_STAMP = '/__gastro-warm-stamp'
export const WARM_LIST = '/offline-urls.json'
const DAY = 24 * 3600e3
const BLOCKED = ['/admin', '/api', '/next/', '/serwist/'] // same prefixes the worker's rules ignore

/** A same-origin site path that is not the admin, the API or a worker/preview route. */
export function isWarmable(path: unknown, base: string): boolean {
  if (typeof path !== 'string' || !path.startsWith('/') || path.startsWith('//') || path.includes('\\')) return false
  let url: URL
  try {
    url = new URL(path, base)
  } catch {
    return false
  }
  if (url.origin !== new URL(base).origin) return false
  const p = url.pathname.toLowerCase()
  return !p.includes('//') && !BLOCKED.some((b) => p.startsWith(b))
}

export async function warmPages(opts: { cache: Cache; fetchFn: typeof fetch; now: number; base: string }): Promise<'warmed' | 'fresh' | 'failed'> {
  const { cache, fetchFn, now, base } = opts
  const stampUrl = `${base}${WARM_STAMP}`
  const last = Number(await (await cache.match(stampUrl))?.text())
  if (Number.isFinite(last) && last > 0 && now - last < DAY && now >= last) return 'fresh'

  let paths: string[]
  let listResponse: Response
  try {
    listResponse = await fetchFn(`${base}${WARM_LIST}`, { credentials: 'omit' })
    if (!isCacheableResponse(listResponse)) return 'failed'
    const body = (await listResponse.clone().json()) as { urls?: unknown }
    if (!Array.isArray(body.urls)) return 'failed'
    paths = body.urls.filter((u): u is string => isWarmable(u, base))
  } catch {
    return 'failed'
  }

  for (const path of paths) {
    try {
      const res = await fetchFn(`${base}${path}`, { credentials: 'omit' })
      if (isCacheableResponse(res)) await cache.put(`${base}${path}`, res)
    } catch {
      // One page failing must not stop the rest.
    }
  }
  await cache.put(`${base}${WARM_LIST}`, listResponse)
  await cache.put(stampUrl, new Response(String(now)))
  return 'warmed'
}
