'use client'

import { usePathname } from 'next/navigation'
import { useState, useSyncExternalStore } from 'react'

const noSubscribe = () => () => {}
// The worker adds this meta tag to pages it serves from its saved copies.
const isMarked = () => document.querySelector('meta[name="gastro-offline-copy"]') !== null

/**
 * Whether the page on screen is a saved copy. The mark belongs to the document the visitor
 * loaded and stays there while they move between pages, so it counts only on that first page.
 */
export function useSavedCopy(): boolean {
  const pathname = usePathname()
  const [loadedWith] = useState(pathname)
  const marked = useSyncExternalStore(noSubscribe, isMarked, () => false)
  return marked && pathname === loadedWith
}
