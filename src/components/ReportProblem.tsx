'use client'

import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

const ENDPOINT = '/next/hata-bildir'

type Status = 'idle' | 'sending' | 'sent' | 'failed'

const listeners = new Set<() => void>()
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => void listeners.delete(l)
}
const storageKey = (fingerprint: string) => `gastroordu:err:${window.location.pathname}:${fingerprint}`
// Fallback for browsers that block sessionStorage: the id then lives for the page's lifetime.
const memoryIds = new Map<string, string>()
function readClientId(fingerprint: string) {
  try {
    return sessionStorage.getItem(storageKey(fingerprint))
  } catch {
    return memoryIds.get(storageKey(fingerprint)) ?? null
  }
}

/**
 * A short, stable hash of the error's name and message. It only tells two errors apart
 * in this browser's session storage; the text itself is never sent anywhere.
 */
export function errorFingerprint(error: unknown): string {
  const text = error instanceof Error ? `${error.name}:${error.message}` : String(error)
  let hash = 5381
  for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0
  return (hash >>> 0).toString(36)
}

function post(payload: Record<string, string>) {
  return fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  })
}

/**
 * One-click problem report for the error pages. A server error is already recorded by
 * `onRequestError` under the digest the boundary receives, so only digest-less (client)
 * errors are posted automatically, once per page and distinct error per session. The optional note
 * is attached to the same digest. Never receives or sends the error message.
 */
export function ReportProblem({ digest: serverDigest, fingerprint = '' }: { digest?: string; fingerprint?: string }) {
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState('')
  const [status, setStatus] = useState<Status>('idle')
  // Server snapshot is null, so the generated id appears only after hydration.
  const getClientId = useCallback(() => readClientId(fingerprint), [fingerprint])
  const clientId = useSyncExternalStore(subscribe, getClientId, () => null)

  useEffect(() => {
    if (serverDigest || readClientId(fingerprint)) return
    const id = `c-${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`
    try {
      sessionStorage.setItem(storageKey(fingerprint), id)
    } catch {
      memoryIds.set(storageKey(fingerprint), id)
    }
    listeners.forEach((l) => l())
    post({ digest: id, path: window.location.pathname, kind: 'client' }).catch(() => {})
  }, [serverDigest, fingerprint])

  const digest = serverDigest ?? clientId ?? undefined

  async function submit() {
    if (!digest) return
    setStatus('sending')
    try {
      const res = await post({
        digest,
        path: window.location.pathname,
        kind: serverDigest ? 'server' : 'client',
        ...(note.trim() ? { note: note.trim() } : {}),
      })
      setStatus(res.ok ? 'sent' : 'failed')
    } catch {
      setStatus('failed')
    }
  }

  return (
    <div className="mt-8 font-body text-[13px] text-[#8A96A8]">
      {status === 'sent' ? (
        <p role="status" className="m-0 text-base text-navy">
          Teşekkürler, bildiriminiz bize ulaştı.
        </p>
      ) : open ? (
        <div className="mx-auto flex max-w-[440px] flex-col gap-3 text-left">
          <label htmlFor="report-note" className="text-sm text-navy">
            Ne yapmaya çalışıyordunuz? (isteğe bağlı)
          </label>
          <textarea
            id="report-note"
            value={note}
            maxLength={1000}
            rows={4}
            onChange={(e) => setNote(e.target.value)}
            className="rounded-xl border-[1.5px] border-navy/30 bg-white p-3 font-body text-base text-navy"
          />
          <button
            type="button"
            onClick={submit}
            disabled={!digest || status === 'sending'}
            className="cursor-pointer self-start rounded-full border-none bg-navy px-6 py-3 font-heading text-sm font-bold text-[#F7F4EA] disabled:opacity-60"
          >
            Gönder
          </button>
          {status === 'failed' && (
            <p role="alert" className="m-0 text-sm text-coral-deep">
              Bildirim gönderilemedi. Lütfen biraz sonra tekrar deneyin.
            </p>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="cursor-pointer border-none bg-transparent p-0 font-body text-sm text-navy underline"
        >
          Sorunu bildir
        </button>
      )}
      {digest && <p className="mt-3 mb-0">Hata kodu: {digest}</p>}
    </div>
  )
}
