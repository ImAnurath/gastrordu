'use client'

import { useDocumentInfo } from '@payloadcms/ui'
import { useEffect, useRef, useState } from 'react'
import { docPath } from '@/lib/preview'
import { qrFileName, qrPngDataUrl, qrSvg } from '@/lib/qr'
import { siteUrl } from '@/lib/site-url'

type Col = 'pages' | 'events' | 'news'
type Result = { url: string; slug: string; svgUrl: string; png: string }

const linkStyle = {
  padding: '6px 14px',
  border: '1px solid var(--theme-elevation-300)',
  borderRadius: 4,
  color: 'var(--theme-text)',
  background: 'var(--theme-elevation-50)',
  textDecoration: 'none',
  fontSize: 14,
} as const

export function QrButton() {
  const { id, collectionSlug, hasPublishedDoc } = useDocumentInfo()
  const dialog = useRef<HTMLDialogElement>(null)
  const [result, setResult] = useState<Result | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const svgUrlRef = useRef<string | null>(null)

  useEffect(() => () => { if (svgUrlRef.current) URL.revokeObjectURL(svgUrlRef.current) }, [])

  const canMake = Boolean(id && collectionSlug && hasPublishedDoc)

  const make = async () => {
    setBusy(true)
    setError('')
    try {
      const res = await fetch(`/api/${collectionSlug}/${id}?depth=0&draft=false`, { credentials: 'include' })
      if (!res.ok) throw new Error('fetch')
      const { slug } = (await res.json()) as { slug?: string }
      if (!slug) throw new Error('slug')
      const url = `${siteUrl()}${docPath(collectionSlug as Col, slug)}`
      const [svg, png] = await Promise.all([qrSvg(url), qrPngDataUrl(url)])
      if (svgUrlRef.current) URL.revokeObjectURL(svgUrlRef.current)
      svgUrlRef.current = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))
      setResult({ url, slug, svgUrl: svgUrlRef.current, png })
      dialog.current?.showModal()
    } catch {
      setError('QR kod hazırlanamadı. Lütfen tekrar deneyin.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <button
        type="button"
        className="btn btn--style-secondary btn--size-medium"
        disabled={!canMake || busy}
        onClick={make}
        style={{ margin: 0 }}
      >
        QR kod
      </button>
      {!canMake && (
        <span style={{ fontSize: 13, color: 'var(--theme-elevation-500)' }}>QR kod için önce sayfayı yayınlayın.</span>
      )}
      {error && (
        <span role="alert" style={{ fontSize: 13, color: 'var(--theme-error-500)' }}>
          {error}
        </span>
      )}
      <dialog
        ref={dialog}
        aria-label="QR kod"
        style={{
          background: 'var(--theme-elevation-0)',
          color: 'var(--theme-text)',
          border: '1px solid var(--theme-elevation-200)',
          borderRadius: 8,
          padding: 24,
          maxWidth: 420,
        }}
      >
        {result && (
          <div style={{ display: 'grid', gap: 14, justifyItems: 'center' }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={result.png} alt="QR kod" width={280} height={280} style={{ background: '#fff' }} />
            <p style={{ margin: 0, wordBreak: 'break-all', textAlign: 'center' }}>{result.url}</p>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
              <a href={result.svgUrl} download={qrFileName(result.slug, 'svg')} style={linkStyle}>
                SVG indir (afiş için)
              </a>
              <a href={result.png} download={qrFileName(result.slug, 'png')} style={linkStyle}>
                PNG indir
              </a>
            </div>
            <button type="button" className="btn btn--style-secondary btn--size-small" onClick={() => dialog.current?.close()}>
              Kapat
            </button>
          </div>
        )}
      </dialog>
    </div>
  )
}
