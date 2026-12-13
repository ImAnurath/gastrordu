import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next/font/google', () => {
  const font = (name: string) => () => ({ variable: `font-${name}`, className: `font-${name}` })
  return { Archivo: font('archivo'), Dancing_Script: font('dancing'), Source_Serif_4: font('serif') }
})
vi.mock('next/headers', () => ({ draftMode: async () => ({ isEnabled: false }) }))
vi.mock('@/lib/cms', () => ({ getSiteSettings: async () => ({}) }))
vi.mock('@/components/Header', () => ({ Header: () => null }))
vi.mock('@/components/Footer', () => ({ Footer: () => null }))
vi.mock('@/components/OfflineBanner', () => ({ OfflineBanner: () => null }))
vi.mock('@/components/ServiceWorker', () => ({ ServiceWorker: () => null }))
vi.mock('@/components/ExitPreviewForm', () => ({ ExitPreviewForm: () => null }))

describe('(site) root layout', () => {
  it('lets Next switch smooth scrolling off while navigating, so pages open at the top', async () => {
    const { default: SiteLayout } = await import('../layout')
    const html = renderToStaticMarkup(await SiteLayout({ children: <p>Merhaba</p> }))
    expect(html).toMatch(/^<html lang="tr"[^>]*data-scroll-behavior="smooth"/)
  })
})
