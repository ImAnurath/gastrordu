import { isCacheableResponse } from './rules'

// Saves the home page and the current festival's page after load, so they open offline.
// Visitors only (user rule): every address is checked to be a same-origin public site path
// before it is fetched, so nothing under /admin or /api can ever be saved this way.

export const WARM_STAMP = '/__gastro-warm-stamp'
export const WARM_LIST = '/offline-urls.json'
const DAY = 24 * 3600e3
const FETCH_TIMEOUT = 10_000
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

/** A short id of the worker's file list: the same for one build, different after a deploy that changes a file. */
export function buildIdOf(entries: readonly (string | { url: string; revision?: string | null })[]): string {
  const names = entries.map((e) => (typeof e === 'string' ? e : `${e.url} ${e.revision ?? ''}`)).sort()
  let hash = 0x811c9dc5 // FNV-1a, 32 bits
  for (const char of names.join('\n')) hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193)
  return (hash >>> 0).toString(36)
}

/** Wraps a job so that asking again while it runs waits for that run instead of starting another. Never rejects. */
export function oneAtATime(job: () => Promise<unknown>): () => Promise<void> {
  let running: Promise<void> | undefined
  return () =>
    (running ??= job()
      .then(() => {}, () => {})
      .finally(() => {
        running = undefined
      }))
}

/**
 * Saves the listed pages, at most once a day per build: after a deploy the saved HTML names
 * JS/CSS files the new worker no longer keeps. The stamp is written only when every page was
 * saved, so after a failure the next call tries again.
 */
export async function warmPages(opts: {
  cache: Cache
  fetchFn: typeof fetch
  now: number
  base: string
  build: string
}): Promise<'warmed' | 'fresh' | 'failed'> {
  const { cache, fetchFn, now, base, build } = opts
  const stampUrl = `${base}${WARM_STAMP}`
  const [stampBuild, stampTime] = ((await (await cache.match(stampUrl))?.text()) ?? '').split(' ')
  const age = now - Number(stampTime)
  if (stampBuild === build && age >= 0 && age < DAY) return 'fresh'

  // Never from the browser's HTTP cache: it may still hold the HTML of the previous build.
  const get = (path: string) =>
    fetchFn(`${base}${path}`, { credentials: 'omit', cache: 'no-store', signal: AbortSignal.timeout(FETCH_TIMEOUT) })

  let paths: string[]
  let listResponse: Response
  try {
    listResponse = await get(WARM_LIST)
    if (!isCacheableResponse(listResponse)) return 'failed'
    const body = (await listResponse.clone().json()) as { urls?: unknown }
    if (!Array.isArray(body.urls)) return 'failed'
    paths = body.urls.filter((u): u is string => isWarmable(u, base))
  } catch {
    return 'failed'
  }

  let allSaved = true
  for (const path of paths) {
    try {
      const res = await get(path)
      if (isCacheableResponse(res)) await cache.put(`${base}${path}`, res)
      else allSaved = false
    } catch {
      allSaved = false // One page failing must not stop the rest.
    }
  }
  await cache.put(`${base}${WARM_LIST}`, listResponse)
  if (!allSaved) return 'failed'
  await cache.put(stampUrl, new Response(`${build} ${now}`))
  return 'warmed'
}
