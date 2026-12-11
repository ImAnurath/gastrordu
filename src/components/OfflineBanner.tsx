'use client'

import { useSyncExternalStore } from 'react'

type State = 'live' | 'copy' | 'offline'

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

// The worker adds this meta tag to pages it serves from its saved copies.
function getState(): State {
  if (document.querySelector('meta[name="gastro-offline-copy"]')) return 'copy'
  return navigator.onLine ? 'live' : 'offline'
}

const TEXT: Record<Exclude<State, 'live'>, string> = {
  copy: 'Çevrimdışısınız. Bu sayfanın kaydedilmiş hâli gösteriliyor.',
  offline: 'Çevrimdışısınız. Bazı bölümler çalışmayabilir.',
}

/** A thin strip at the top that tells visitors when they see a saved copy or have lost the connection. */
export function OfflineBanner() {
  const state = useSyncExternalStore(subscribe, getState, () => 'live' as State)
  if (state === 'live') return null
  return (
    <div role="status" className="sticky top-0 z-[100] bg-navy px-7 py-2 text-center font-heading text-[14px] font-bold text-cream">
      {TEXT[state]}
    </div>
  )
}
