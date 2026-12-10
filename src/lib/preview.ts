/**
 * Only same-site paths may be redirected to: a single leading `/`, never `//` or
 * `/\` (protocol-relative), and no backslashes, whitespace or control characters
 * (browsers strip tabs/newlines, which would turn `/\t/evil.com` into `//evil.com`).
 */
export const isSafeRedirectPath = (path: string | null | undefined): path is string => {
  if (!path || path.length > 2048) return false
  if (!path.startsWith('/') || path.startsWith('//')) return false
  if (/[\\\s\u0000-\u001f\u007f]/.test(path)) return false
  return true
}

const PREFIX = { events: '/etkinlikler', news: '/haberler' } as const

/** Public URL path of a content doc. */
export const docPath = (collection: 'pages' | 'events' | 'news', slug: string | null | undefined): string => {
  if (collection === 'pages') return !slug || slug === 'home' ? '/' : `/${slug}`
  return slug ? `${PREFIX[collection]}/${slug}` : PREFIX[collection]
}

/** Admin "Önizleme" target: the preview route authenticates the editor, then redirects. */
export const previewUrl = (collection: 'pages' | 'events' | 'news', slug: string | null | undefined): string =>
  `/next/preview?path=${encodeURIComponent(docPath(collection, slug))}`
