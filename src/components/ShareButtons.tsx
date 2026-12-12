'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { shareLinks } from '@/lib/share'

const BTN =
  'inline-flex h-11 min-w-11 items-center justify-center gap-2 rounded-full border-[1.5px] border-[#B8C2D4] bg-transparent px-3 font-heading text-[14px] font-semibold text-cream no-underline transition hover:border-cream hover:bg-white/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue'

const svg = { width: 20, height: 20, viewBox: '0 0 24 24', fill: 'currentColor', 'aria-hidden': true, focusable: false } as const

const noopSubscribe = () => () => {}
const canShareNow = () => typeof navigator !== 'undefined' && typeof navigator.share === 'function'

/** Share links for a page. The native share button needs the browser, so it only appears after hydration. */
export function ShareButtons({ url, title }: { url: string; title: string }) {
  const links = shareLinks(url, title)
  // false on the server and during hydration, then the real value: no mismatch.
  const canShare = useSyncExternalStore(noopSubscribe, canShareNow, () => false)
  const [copied, setCopied] = useState(false)
  const [manual, setManual] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => {
    if (manual) input.current?.select()
  }, [manual])

  async function copy() {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('no clipboard')
      await navigator.clipboard.writeText(url)
      setManual(false)
      setCopied(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setCopied(false), 2000)
    } catch {
      setManual(true)
    }
  }

  async function nativeShare() {
    try {
      await navigator.share({ title, url })
    } catch {
      // Cancelled by the visitor; nothing to do.
    }
  }

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 font-heading text-[14px] font-semibold text-[#B8C2D4]">Paylaş:</span>
        <a href={links.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp ile paylaş" className={BTN}>
          <svg {...svg}>
            <path d="M12.04 2a9.9 9.9 0 0 0-8.5 14.9L2 22l5.25-1.38A9.9 9.9 0 1 0 12.04 2Zm0 18.1c-1.5 0-2.9-.4-4.1-1.1l-.3-.18-3.1.8.83-3.03-.2-.31a8.1 8.1 0 1 1 6.87 3.82Zm4.45-6.07c-.24-.12-1.44-.71-1.66-.79-.22-.08-.38-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.52.06a6.6 6.6 0 0 1-1.95-1.2 7.3 7.3 0 0 1-1.35-1.68c-.14-.24-.02-.37.1-.49.1-.1.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.8-.2-.47-.4-.4-.55-.41h-.47c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.69 2.58 4.1 3.62.57.25 1.02.4 1.37.5.58.18 1.1.16 1.51.1.46-.07 1.44-.59 1.64-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.46-.28Z" />
          </svg>
        </a>
        <a href={links.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook'ta paylaş" className={BTN}>
          <svg {...svg}>
            <path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.95.46-1.88 1.95-1.88h1.5V3.7S15.6 3.5 14.3 3.5c-2.7 0-4.4 1.64-4.4 4.6v2.4H7v3.3h2.9V22h3.6Z" />
          </svg>
        </a>
        <a href={links.x} target="_blank" rel="noopener noreferrer" aria-label="X'te paylaş" className={BTN}>
          <svg {...svg}>
            <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.16h1.7L7.4 4.75H5.58l11.09 14.41Z" />
          </svg>
        </a>
        <button type="button" onClick={copy} aria-label="Bağlantıyı kopyala" className={BTN}>
          <svg {...svg}>
            <path d="M16 1H6a2 2 0 0 0-2 2v12h2V3h10V1Zm3 4H10a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2Zm0 16h-9V7h9v14Z" />
          </svg>
        </button>
        {canShare && (
          <button type="button" onClick={nativeShare} className={BTN}>
            Paylaş
          </button>
        )}
        <span role="status" className="font-heading text-[14px] font-semibold text-blue">
          {copied ? 'Kopyalandı' : ''}
        </span>
      </div>
      {manual && (
        <input
          ref={input}
          readOnly
          value={url}
          aria-label="Sayfa bağlantısı"
          onFocus={(e) => e.currentTarget.select()}
          className="mt-3 w-full max-w-[520px] rounded-lg border border-[#B8C2D4] bg-cream px-3 py-2 font-body text-[14px] text-navy"
        />
      )}
    </div>
  )
}
