'use client'

import { SerwistProvider } from '@serwist/turbopack/react'
import { useEffect } from 'react'
import { useSavedCopy } from '@/lib/use-saved-copy'

// Registers the offline worker for visitors. Rendered only by the (site) layout, never the admin.
// Off in `next dev` unless NEXT_PUBLIC_SW_DEV=1, so a stale worker never hides dev changes.
// cacheOnNavigation is off: the worker's own runtime rules decide what is saved, not every
// client-side navigation URL.
const disabled = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_SW_DEV !== '1'

export function ServiceWorker() {
  const savedCopy = useSavedCopy()

  // Ask the worker to save the home page and the current festival ahead: once per page load when
  // the browser is idle, and again when a new worker takes over (after a deploy the first message
  // may have reached the old one). The worker does nothing if it has saved them recently.
  useEffect(() => {
    if (disabled || !('serviceWorker' in navigator)) return
    const container = navigator.serviceWorker
    let cancelled = false
    const ask = () =>
      void container.ready
        .then((reg) => {
          if (!cancelled) reg.active?.postMessage({ type: 'gastro-warm' })
        })
        .catch(() => {})
    // Look for a new worker on every page load: the browser's own check can come too late for a
    // short visit, and a deploy or the kill switch must reach visitors.
    const onIdle = () => {
      ask()
      void container.ready
        .then((reg) => {
          if (!cancelled) return reg.update()
        })
        .catch(() => {})
    }
    container.addEventListener('controllerchange', ask)
    const hasIdle = 'requestIdleCallback' in window
    const id = hasIdle ? window.requestIdleCallback(onIdle, { timeout: 5000 }) : setTimeout(onIdle, 2000)
    return () => {
      cancelled = true
      container.removeEventListener('controllerchange', ask)
      if (hasIdle) window.cancelIdleCallback(id as number)
      else clearTimeout(id)
    }
  }, [])

  // Only a saved copy needs a reload when the connection returns; on a fresh page it would throw
  // away what the visitor is typing.
  return <SerwistProvider swUrl="/serwist/sw.js" disable={disabled} cacheOnNavigation={false} reloadOnOnline={savedCopy} />
}
