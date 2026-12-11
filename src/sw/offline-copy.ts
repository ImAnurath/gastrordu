// Marks a page the worker serves from its cache, so the page can tell visitors they are
// looking at a saved copy. Pure: no service-worker globals.

const MARK = '<meta name="gastro-offline-copy" content="1">'

/** For `text/html`, adds the offline-copy meta tag before `</head>`; other types are returned as they are. */
export async function markOfflineCopy(res: Response): Promise<Response> {
  if (!(res.headers.get('content-type') ?? '').includes('text/html')) return res
  const html = (await res.text()).replace('</head>', `${MARK}</head>`)
  // The body is now decoded text of a new length: the server's transfer headers no longer apply
  // (a kept `content-encoding: gzip` makes the browser fail to decode the page).
  const headers = new Headers(res.headers)
  for (const name of ['content-length', 'content-encoding', 'transfer-encoding']) headers.delete(name)
  return new Response(html, { status: res.status, statusText: res.statusText, headers })
}
