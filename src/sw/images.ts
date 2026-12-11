import { isCacheableResponse } from './rules'

// Photo fetching for the worker. Pure: no service-worker globals.

/** A 1×1 transparent GIF, shown in place of a photo that can't be loaded offline. */
export const TRANSPARENT_IMAGE = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'

export function transparentImageResponse(): Response {
  const bytes = Uint8Array.from(atob(TRANSPARENT_IMAGE.split(',')[1]), (c) => c.charCodeAt(0))
  return new Response(bytes, { headers: { 'Content-Type': 'image/gif', 'Cache-Control': 'no-store' } })
}

/**
 * R2 photos are fetched in CORS mode so the answer is readable (and can be saved). Without a
 * CORS rule on the bucket that fetch fails; the photo is then fetched as the page asked for it,
 * shown, but not saved (an opaque answer). Same-origin photos are fetched as they are.
 */
export async function fetchImage(
  request: Request,
  r2Origin: string,
  fetchFn: typeof fetch = fetch,
): Promise<{ response: Response; cacheable: boolean }> {
  if (r2Origin && new URL(request.url).origin === r2Origin) {
    let response: Response
    try {
      response = await fetchFn(new Request(request.url, { mode: 'cors', credentials: 'omit' }))
    } catch {
      return { response: await fetchFn(request), cacheable: false }
    }
    return { response, cacheable: isCacheableResponse(response) }
  }
  const response = await fetchFn(request)
  return { response, cacheable: isCacheableResponse(response) }
}
