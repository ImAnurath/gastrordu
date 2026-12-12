/** Share-page links for the social networks we offer. All values are URL-encoded. */
export function shareLinks(url: string, title: string): { whatsapp: string; facebook: string; x: string } {
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  return {
    whatsapp: `https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
    x: `https://x.com/intent/post?text=${t}&url=${u}`,
  }
}
