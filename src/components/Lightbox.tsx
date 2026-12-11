'use client'

import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'

export type LightboxItem = { src: string; alt: string; caption?: string }

const SWIPE_MIN_PX = 40
const FOCUSABLE = 'button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'

/**
 * Full-screen image viewer: portal to body, arrow keys / buttons / swipe to
 * move (wrapping), Escape / backdrop / Kapat to close. Focus is trapped while
 * open and handed back to the trigger on close; body scroll is locked.
 */
export function Lightbox({
  items,
  index,
  onClose,
  onIndexChange,
}: {
  items: LightboxItem[]
  index: number | null
  onClose(): void
  onIndexChange(i: number): void
}) {
  const open = index !== null && items.length > 0
  const dialogRef = useRef<HTMLDivElement>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  // A swipe that ends on the backdrop is followed by a click on it: that click must not close.
  const swiped = useRef(false)
  const n = items.length

  // Latest values for the document listener (registered once per open).
  const live = useRef({ index, n, onClose, onIndexChange })
  useEffect(() => {
    live.current = { index, n, onClose, onIndexChange }
  })

  useEffect(() => {
    if (!open) return
    const trigger = document.activeElement as HTMLElement | null
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    dialogRef.current?.querySelector<HTMLElement>('[data-close]')?.focus()

    const onKey = (e: KeyboardEvent) => {
      const { index: i, n: count, onClose: close, onIndexChange: change } = live.current
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight' && i !== null && count > 1) change((i + 1) % count)
      else if (e.key === 'ArrowLeft' && i !== null && count > 1) change((i - 1 + count) % count)
      else if (e.key === 'Tab') {
        const els = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
        if (els.length === 0) return
        const first = els[0]
        const last = els[els.length - 1]
        const active = document.activeElement
        if (e.shiftKey && (active === first || !dialogRef.current?.contains(active))) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && (active === last || !dialogRef.current?.contains(active))) {
          e.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
      trigger?.focus?.()
    }
  }, [open])

  if (!open || index === null) return null
  const item = items[Math.min(index, n - 1)]
  const step = (d: number) => onIndexChange((index + d + n) % n)

  const arrow =
    'absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-cream/95 text-[24px] font-bold leading-none text-navy shadow-lg transition hover:bg-cream'

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={item.alt || 'Görsel'}
      onClick={(e) => {
        if (swiped.current) {
          swiped.current = false
          return
        }
        if (e.target === e.currentTarget) onClose()
      }}
      onPointerDown={(e) => {
        swiped.current = false
        start.current = { x: e.clientX, y: e.clientY }
      }}
      onPointerUp={(e) => {
        const s = start.current
        start.current = null
        if (!s || n < 2) return
        const dx = e.clientX - s.x
        const dy = e.clientY - s.y
        if (Math.abs(dx) >= SWIPE_MIN_PX && Math.abs(dx) > Math.abs(dy)) {
          swiped.current = true
          step(dx < 0 ? 1 : -1)
        }
      }}
      className="fixed inset-0 z-[100] flex touch-pan-y flex-col items-center justify-center gap-3 bg-navy/85 p-4 backdrop-blur-sm [animation:lightboxIn_.2s_ease] motion-reduce:[animation:none]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        key={index}
        src={item.src}
        alt={item.alt}
        draggable={false}
        className="max-h-[80vh] max-w-[94vw] select-none rounded-[14px] shadow-[0_30px_80px_-20px_rgba(0,0,0,.6)] [animation:lightboxSlide_.25s_ease] motion-reduce:[animation:none]"
      />
      {item.caption && <p className="m-0 max-w-[94vw] text-center font-heading text-[16px] font-bold text-cream">{item.caption}</p>}
      {n > 1 && (
        <>
          <p className="m-0 font-heading text-[13px] font-semibold tracking-[0.08em] text-cream/80">
            {index + 1} / {n}
          </p>
          <button type="button" onClick={() => step(-1)} aria-label="Önceki" className={`${arrow} left-4`}>
            ‹
          </button>
          <button type="button" onClick={() => step(1)} aria-label="Sonraki" className={`${arrow} right-4`}>
            ›
          </button>
        </>
      )}
      <button
        type="button"
        data-close
        onClick={onClose}
        aria-label="Kapat"
        className="absolute right-5 top-5 flex h-11 w-11 items-center justify-center rounded-full bg-cream/95 text-[24px] font-bold leading-none text-navy shadow-lg transition hover:bg-cream"
      >
        ×
      </button>
    </div>,
    document.body,
  )
}
