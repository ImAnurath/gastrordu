'use client'

import { SerwistProvider } from '@serwist/turbopack/react'

// Registers the offline worker for visitors. Rendered only by the (site) layout, never the admin.
// Off in `next dev` unless NEXT_PUBLIC_SW_DEV=1, so a stale worker never hides dev changes.
export function ServiceWorker() {
  return (
    <SerwistProvider
      swUrl="/serwist/sw.js"
      disable={process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_SW_DEV !== '1'}
      reloadOnOnline
    />
  )
}
