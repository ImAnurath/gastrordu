'use client'

import { useCallback, useSyncExternalStore } from 'react'

/**
 * "Programım": the visitor's starred program items per event, kept in localStorage
 * under `gastroordu:programim:<slug>` as a list of program item ids. Every list on
 * the page (and other tabs, via the `storage` event) reads the same store.
 */
type Snapshot = { starred: ReadonlySet<string>; available: boolean }

const PREFIX = 'gastroordu:programim:'
const UNAVAILABLE: Snapshot = { starred: new Set(), available: false }

const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  window.addEventListener('storage', onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('storage', onChange)
  }
}

const parse = (raw: string | null): string[] => {
  if (!raw) return []
  try {
    const value: unknown = JSON.parse(raw)
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []
  } catch {
    return []
  }
}

// Storage can throw on access (blocked cookies, some private modes) or on write (quota);
// either way the feature hides rather than pretending to save.
let writeFailed = false

// getSnapshot must return the same object while the stored value is unchanged.
const cache = new Map<string, { raw: string | null; snapshot: Snapshot }>()

function read(slug: string): Snapshot {
  if (writeFailed) return UNAVAILABLE
  let raw: string | null
  try {
    raw = window.localStorage.getItem(PREFIX + slug)
  } catch {
    return UNAVAILABLE
  }
  const hit = cache.get(slug)
  if (hit && hit.raw === raw) return hit.snapshot
  const snapshot = { starred: new Set(parse(raw)), available: true }
  cache.set(slug, { raw, snapshot })
  return snapshot
}

function write(slug: string, ids: string[]) {
  try {
    window.localStorage.setItem(PREFIX + slug, JSON.stringify(ids))
  } catch {
    writeFailed = true
  }
  emit()
}

const serverSnapshot = () => UNAVAILABLE

export function useStarred(eventSlug: string): {
  starred: ReadonlySet<string>
  toggle(id: string): void
  available: boolean
} {
  const { starred, available } = useSyncExternalStore(
    subscribe,
    () => read(eventSlug),
    serverSnapshot,
  )
  const toggle = useCallback(
    (id: string) => {
      const current = read(eventSlug)
      if (!current.available) return
      const next = new Set(current.starred)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      write(eventSlug, [...next])
    },
    [eventSlug],
  )
  return { starred, toggle, available }
}
