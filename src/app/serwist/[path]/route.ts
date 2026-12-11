import { createSerwistRoute } from '@serwist/turbopack'
import { keepSiteEntries, siteChunkSet } from '@/lib/sw-precache'

// Serves the service worker at /serwist/sw.js, bundled from src/app/sw.ts at build time.
// Precache: visitor-facing chunks and a few public files only. Admin chunks are filtered
// out by keepSiteEntries (user rule: nothing from the admin is ever saved offline).

const r2Origin = process.env.R2_PUBLIC_URL ? new URL(process.env.R2_PUBLIC_URL).origin : ''

export const { dynamic, dynamicParams, revalidate, generateStaticParams, GET } = createSerwistRoute({
  swSrc: 'src/app/sw.ts',
  globPatterns: ['.next/static/**/*.{js,css}', 'public/offline.html', 'public/logo.png', 'public/icons/*.png'],
  manifestTransforms: [async (entries) => ({ manifest: keepSiteEntries(entries, siteChunkSet('.next')), warnings: [] })],
  // No source map: /serwist/sw.js.map is never produced or served.
  esbuildOptions: { sourcemap: false, define: { 'process.env.R2_ORIGIN': JSON.stringify(r2Origin) } },
})
