import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'

const r2Public = process.env.R2_PUBLIC_URL ? new URL(process.env.R2_PUBLIC_URL) : null

const nextConfig: NextConfig = {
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
