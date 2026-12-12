'use client'

import { useSyncExternalStore } from 'react'
import { useSavedCopy } from '@/lib/use-saved-copy'

function subscribe(onChange: () => void) {
  window.addEventListener('online', onChange)
  window.addEventListener('offline', onChange)
  return () => {
    window.removeEventListener('online', onChange)
    window.removeEventListener('offline', onChange)
  }
}

const TEXT = {
  copy: 'Çevrimdışısınız. Bu sayfanın kaydedilmiş hâli gösteriliyor.',
  offline: 'Çevrimdışısınız. Bazı bölümler çalışmayabilir.',
}

/** A thin strip at the top that tells visitors when they see a saved copy or have lost the connection. */
export function OfflineBanner() {
  const savedCopy = useSavedCopy()
  const online = useSyncExternalStore(subscribe, () => navigator.onLine, () => true)
  const text = savedCopy ? TEXT.copy : online ? null : TEXT.offline
  // The status container is always in the page, so screen readers announce text put into it.
  // Fixed at the bottom edge: the fixed header at the top stays whole and no gap appears.
  return (
    <div role="status" className="fixed inset-x-0 bottom-0 z-[100]">
      {text && (
        <div className="bg-navy px-7 py-2 text-center font-heading text-[14px] font-bold text-cream">{text}</div>
      )}
    </div>
  )
}
