export const MAP_EMBED_MESSAGE =
  "Google Haritalar'dan 'Haritayı yerleştir' bağlantısını yapıştırın."

/** True only for `https://www.google.com/maps/embed…` (exact host, no port/credentials). */
export const isGoogleMapsEmbed = (value: string): boolean => {
  if (typeof value !== 'string' || value !== value.trim()) return false
  let url: URL
  try {
    url = new URL(value)
  } catch {
    return false
  }
  return (
    url.protocol === 'https:' &&
    url.host === 'www.google.com' &&
    (url.pathname === '/maps/embed' || url.pathname.startsWith('/maps/embed/'))
  )
}

/**
 * Editors often paste the whole `<iframe …>` snippet Google gives them; pull the
 * `src` out of it. Anything else is only trimmed (validation decides afterwards).
 */
export const extractMapEmbedUrl = <T>(input: T): T | string => {
  if (typeof input !== 'string') return input
  const trimmed = input.trim()
  if (!/^<iframe[\s>]/i.test(trimmed)) return trimmed
  const match = /\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(trimmed)
  const src = match?.[1] ?? match?.[2]
  return src ? src.replace(/&amp;/g, '&').trim() : trimmed
}

/** Payload validator: empty is fine (no map); otherwise must be a Google Maps embed URL. */
export const validateMapEmbedUrl = (value: string | null | undefined): true | string =>
  !value || isGoogleMapsEmbed(value) ? true : MAP_EMBED_MESSAGE
