const YT_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com']
const ID = /^[A-Za-z0-9_-]+$/
const VIMEO_ID = /^\d+$/

/** Maps a YouTube/Vimeo page URL to a privacy-friendly embed URL; anything else is null. */
export const toEmbedUrl = (input: string): string | null => {
  let u: URL
  try {
    u = new URL(input.trim())
  } catch {
    return null
  }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null
  const host = u.hostname.toLowerCase()
  let yt: string | null = null
  if (YT_HOSTS.includes(host)) {
    if (u.pathname === '/watch') yt = u.searchParams.get('v')
    else if (u.pathname.startsWith('/shorts/')) yt = u.pathname.split('/')[2] ?? null
  } else if (host === 'youtu.be') {
    yt = u.pathname.split('/')[1] ?? null
  }
  if (yt) return ID.test(yt) ? `https://www.youtube-nocookie.com/embed/${yt}` : null
  if (host === 'vimeo.com' || host === 'www.vimeo.com') {
    const id = u.pathname.split('/')[1] ?? ''
    return VIMEO_ID.test(id) ? `https://player.vimeo.com/video/${id}` : null
  }
  return null
}
