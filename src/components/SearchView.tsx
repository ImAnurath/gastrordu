'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { foldEntry, highlight, isSearchable, queryWords, searchFolded, snippet, type FoldedEntry, type SearchEntry } from '@/lib/search'

type Load = { state: 'loading' } | { state: 'error' } | { state: 'ready'; entries: FoldedEntry[] }

const MAX_SHOWN = 50
/**
 * Safari throws after 100 address changes in 30 seconds, and Next repeats each of ours: one write
 * a second at most stays below that however long the visitor types.
 */
const ADDRESS_DELAY = 1000
/** On a weak signal, how long to wait for the server before using the kept list (as the worker does for pages). */
const FRESH_TIMEOUT = 3000

const KIND_LABEL = { event: 'Etkinlik', news: 'Haber' } as const

function Marked({ text, words }: { text: string; words: string[] }) {
  return (
    <>
      {highlight(text, words).map((part, i) =>
        part.hit ? (
          <mark key={i} className="rounded-sm bg-[#F8D98B] px-0.5 text-navy">
            {part.text}
          </mark>
        ) : (
          part.text
        ),
      )}
    </>
  )
}

export function SearchView() {
  const params = useSearchParams()
  // The box keeps its own text: reading it back from the address would drop letters while typing fast.
  const [value, setValue] = useState(() => params.get('q') ?? '')
  const [load, setLoad] = useState<Load>({ state: 'loading' })
  const inputRef = useRef<HTMLInputElement>(null)
  // The address text we last wrote ourselves; a different one means a link or Back changed it.
  const written = useRef(value.trim())
  const addressQ = params.get('q') ?? ''
  const addressTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // A late write would put /arama?q=… on the page the visitor went to.
  useEffect(() => () => clearTimeout(addressTimer.current), [])

  useEffect(() => {
    // useSearchParams lags behind fast typing: only a value that matches the real address and
    // is not ours is a navigation, and only then does the box follow it.
    const now = new URLSearchParams(window.location.search).get('q') ?? ''
    if (addressQ !== now || addressQ === written.current) return
    clearTimeout(addressTimer.current)
    written.current = addressQ
    setValue(addressQ)
  }, [addressQ])

  const fetchIndex = useCallback(() => {
    const read = async (cache: RequestCache, signal?: AbortSignal) => {
      const res = await fetch('/arama-indeks.json', { cache, signal })
      if (!res.ok) throw new Error(String(res.status))
      return (await res.json()) as { entries: SearchEntry[] }
    }
    // The browser may keep the answer for long (stale-while-revalidate), so ask the server whether
    // it is still current. Without an answer the kept copy is better than no search.
    const fresh = new AbortController()
    const timer = setTimeout(() => fresh.abort(), FRESH_TIMEOUT)
    read('no-cache', fresh.signal)
      .finally(() => clearTimeout(timer))
      .catch(() => read('force-cache'))
      .then((data) => setLoad({ state: 'ready', entries: data.entries.map(foldEntry) }))
      .catch(() => setLoad({ state: 'error' }))
  }, [])

  useEffect(() => {
    fetchIndex()
    if (!value) inputRef.current?.focus()
    // Once, on arrival.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const retry = () => {
    setLoad({ state: 'loading' })
    fetchIndex()
  }

  const writeAddress = (text: string) => {
    clearTimeout(addressTimer.current)
    const q = text.trim()
    if (q === written.current) return
    written.current = q
    try {
      window.history.replaceState(null, '', q ? `/arama?q=${encodeURIComponent(q)}` : '/arama')
    } catch {
      // The browser refused: searching matters more than a shareable address.
    }
  }

  const onChange = (next: string) => {
    setValue(next)
    clearTimeout(addressTimer.current)
    addressTimer.current = setTimeout(() => writeAddress(next), ADDRESS_DELAY)
  }

  const query = value.trim()
  const words = useMemo(() => queryWords(query), [query])
  const results = useMemo(
    () => (load.state === 'ready' ? searchFolded(load.entries, query) : []),
    [load, query],
  )
  const searchable = isSearchable(query)
  const searching = searchable && load.state === 'ready'
  const status = !query
    ? ''
    : !searchable
      ? 'En az iki harf yazın.'
      : load.state === 'ready'
        ? results.length > 0
          ? `${results.length} sonuç bulundu`
          : 'Sonuç bulunamadı'
        : load.state === 'loading'
          ? 'Aranıyor…'
          : ''

  return (
    <div>
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault()
          writeAddress(value)
        }}
      >
        <label htmlFor="site-search" className="mb-3 block font-heading text-lg font-bold text-navy">
          Haberlerde ve etkinliklerde arayın
        </label>
        <input
          ref={inputRef}
          id="site-search"
          type="search"
          name="q"
          maxLength={100}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-2xl border-2 border-[#C9C0A6] bg-white px-5 py-4 font-body text-lg text-navy outline-none focus:border-coral-deep"
        />
      </form>

      <p role="status" className="mb-0 mt-5 min-h-6 font-body text-base text-[#556578]">
        {status}
      </p>

      {load.state === 'error' && (
        <div className="mt-4 rounded-2xl bg-white p-6 shadow-sm">
          <p className="m-0 font-body text-lg text-navy">
            Arama şu an çalışmıyor. İnternet bağlantınızı kontrol edip tekrar deneyin.
          </p>
          <button
            type="button"
            onClick={retry}
            className="mt-4 rounded-full border-none bg-coral-deep px-7 py-3 font-heading text-base font-bold text-[#F7F4EA]"
          >
            Tekrar dene
          </button>
        </div>
      )}

      {searching && results.length === 0 && (
        <div className="mt-4 rounded-2xl bg-white p-6 shadow-sm">
          <p className="m-0 font-body text-lg text-navy [overflow-wrap:anywhere]">&quot;{query}&quot; için sonuç bulunamadı.</p>
          <p className="mb-0 mt-3 font-body text-base text-[#556578]">
            Başka bir sözcük deneyebilir ya da{' '}
            <Link href="/etkinlikler" className="font-semibold text-navy underline underline-offset-4">
              Etkinlikler
            </Link>{' '}
            ve{' '}
            <Link href="/haberler" className="font-semibold text-navy underline underline-offset-4">
              Haberler
            </Link>{' '}
            sayfalarına göz atabilirsiniz.
          </p>
        </div>
      )}

      {results.length > MAX_SHOWN && (
        <p className="mb-0 mt-2 font-body text-base text-[#556578]">
          İlk {MAX_SHOWN} sonuç gösteriliyor. Aramanızı daraltmak için bir sözcük daha ekleyin.
        </p>
      )}

      {results.length > 0 && (
        <ul className="m-0 mt-4 list-none space-y-4 p-0">
          {results.slice(0, MAX_SHOWN).map((folded) => {
            const r = folded.entry
            const text = snippet(folded, words)
            return (
              <li key={r.href}>
                <Link
                  href={r.href}
                  onClick={() => writeAddress(value)} // Back must find this search again
                  className="block rounded-2xl bg-white px-6 py-5 text-navy no-underline shadow-sm [overflow-wrap:anywhere] transition-transform hover:-translate-y-0.5"
                >
                  <span className="flex flex-wrap items-center gap-3 font-heading text-sm font-semibold text-[#556578]">
                    <span className="rounded-full bg-navy px-3 py-1 text-xs font-bold tracking-wide text-cream">
                      {KIND_LABEL[r.kind]}
                    </span>
                    {r.dateLabel}
                  </span>
                  <span className="mt-2 block font-heading text-xl font-extrabold">
                    <Marked text={r.title} words={words} />
                  </span>
                  {text && (
                    <span className="mt-2 block font-body text-base text-[#3D4F66]">
                      <Marked text={text} words={words} />
                    </span>
                  )}
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
