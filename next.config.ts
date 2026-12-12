import { withPayload } from '@payloadcms/next/withPayload'
import { withSerwist } from '@serwist/turbopack'
import type { NextConfig } from 'next'

const r2Public = process.env.R2_PUBLIC_URL ? new URL(process.env.R2_PUBLIC_URL) : null

// The pre-CMS festival routes now live on the 2026 event page.
const EVENT_2026 = '/etkinlikler/2026-gastro-ordu-festivali'

const baseSecurityHeaders = [
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains; preload' },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
]

// Read env at call time; unset values are omitted rather than emitted as "undefined".
function buildCsp(): string {
  const r2Origin = process.env.R2_PUBLIC_URL ? new URL(process.env.R2_PUBLIC_URL).origin : ''
  const withR2 = (...sources: string[]) => [...sources, ...(r2Origin ? [r2Origin] : [])].join(' ')
  return [
    "default-src 'self'",
    `img-src ${withR2("'self'", 'data:', 'blob:')}`,
    `media-src ${withR2("'self'")}`,
    'frame-src https://www.google.com https://www.youtube-nocookie.com https://player.vimeo.com',
    // Next injects inline bootstrap scripts; nonces would force fully dynamic rendering.
    // React's dev tooling needs eval(); production and test builds never get 'unsafe-eval'.
    `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''}`,
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    // The service worker fetches R2 photos to save them for offline use.
    `connect-src ${withR2("'self'")}`,
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join('; ')
}

const nextConfig: NextConfig = {
  // Two root layouts ((site) and (payload)) leave no layout for unmatched URLs;
  // app/global-not-found.tsx gives them the styled Turkish 404 instead of Next's default.
  experimental: { globalNotFound: true },
  // withPayload keeps `payload` external only in dev. Bundled in production, the admin
  // pages and the API routes each get their own copy, so `instanceof ValidationError`
  // fails whenever Payload was first initialised from the other one and field errors
  // lose their message. One external copy avoids that.
  serverExternalPackages: ['payload'],
  // The share image routes read their fonts and the logo at runtime; tracing cannot see those reads.
  outputFileTracingIncludes: { '/og/**': ['./src/og/fonts/**', './public/logo.png'] },
  async headers() {
    return [
      { source: '/:path*', headers: baseSecurityHeaders },
      // CSP only for public pages: the Payload admin (client uploads to R2, inline
      // scripts/styles) and the REST API are deliberately excluded.
      {
        source: '/((?!admin(?:/|$)|api(?:/|$)).*)',
        headers: [{ key: 'Content-Security-Policy', value: buildCsp() }],
      },
      // Browsers must always revalidate the worker script so updates reach visitors.
      { source: '/serwist/sw.js', headers: [{ key: 'Cache-Control', value: 'no-cache' }] },
    ]
  },
  async redirects() {
    return [
      { source: '/festival', destination: EVENT_2026, permanent: true },
      { source: '/program', destination: `${EVENT_2026}#program`, permanent: true },
      { source: '/yarisma', destination: `${EVENT_2026}#yarisma`, permanent: true },
    ]
  },
  images: {
    remotePatterns: r2Public
      ? [
          {
            protocol: r2Public.protocol.replace(':', '') as 'http' | 'https',
            hostname: r2Public.hostname,
            ...(r2Public.port ? { port: r2Public.port } : {}),
          },
        ]
      : [],
  },
}

// withSerwist only adds esbuild/esbuild-wasm to serverExternalPackages (the worker route bundles src/app/sw.ts).
export default withSerwist(withPayload(nextConfig, { devBundleServerPackages: false }))
