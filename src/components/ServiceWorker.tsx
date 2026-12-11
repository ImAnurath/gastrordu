'use client'

import { SerwistProvider } from '@serwist/turbopack/react'
import { useEffect } from 'react'

// Registers the offline worker for visitors. Rendered only by the (site) layout, never the admin.
// Off in `next dev` unless NEXT_PUBLIC_SW_DEV=1, so a stale worker never hides dev changes.
// cacheOnNavigation is off: the worker's own runtime rules decide what is saved, not every
// client-side navigation URL.
const disabled = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_SW_DEV !== '1'

export function ServiceWorker() {
  // Once per page load, when the browser is idle, ask the worker to save the home page and the
  // current festival ahead. The worker answers 'fresh' at once within 24 hours.
  useEffect(() => {
    if (disabled || !('serviceWorker' in navigator)) return
    let cancelled = false
    const ask = async () => {
      const reg = await navigator.serviceWorker.ready
      if (!cancelled) reg.active?.postMessage({ type: 'gastro-warm' })
    }
    const idle = () => void ask().catch(() => {})
    if ('requestIdleCallback' in window) {
      const id = window.requestIdleCallback(idle, { timeout: 5000 })
      return () => {
        cancelled = true
        window.cancelIdleCallback(id)
      }
    }
    const timer = setTimeout(idle, 2000)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [])

  return <SerwistProvider swUrl="/serwist/sw.js" disable={disabled} cacheOnNavigation={false} reloadOnOnline />
}
