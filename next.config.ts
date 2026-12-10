import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const r2Public = process.env.R2_PUBLIC_URL ? new URL(process.env.R2_PUBLIC_URL) : null

// The pre-CMS festival routes now live on the 2026 event page.
const EVENT_2026 = '/etkinlikler/2026-gastro-ordu-festivali'

const nextConfig: NextConfig = {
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

export default withPayload(nextConfig, { devBundleServerPackages: false })
