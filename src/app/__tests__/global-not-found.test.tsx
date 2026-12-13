import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next/font/google', () => {
  const font = (name: string) => () => ({ variable: `font-${name}`, className: `font-${name}` })
  return { Archivo: font('archivo'), Dancing_Script: font('dancing'), Source_Serif_4: font('serif') }
})

describe('global-not-found (unmatched URLs, e.g. /a/b/c)', () => {
  it('renders a full Turkish 404 document with the site fonts and a link home', async () => {
    const { default: GlobalNotFound, metadata } = await import('../global-not-found')
    const html = renderToStaticMarkup(<GlobalNotFound />)
    expect(html).toMatch(/^<html lang="tr"[^>]*class="[^"]*font-archivo/)
    expect(html).toContain('data-scroll-behavior="smooth"')
    expect(html).toContain('<body')
    expect(html).toContain('Aradığınız sayfa bulunamadı')
    expect(html).toContain('href="/"')
    expect(metadata.robots).toEqual({ index: false, follow: false })
  })

  it('is enabled in next.config', async () => {
    const { default: config } = await import('../../../next.config')
    expect(config.experimental?.globalNotFound).toBe(true)
  })
})
