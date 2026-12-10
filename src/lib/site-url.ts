/** Public origin of the site (no trailing slash), for absolute URLs in feeds, calendars and the sitemap. */
export const siteUrl = (): string =>
  (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000').replace(/\/+$/, '')
