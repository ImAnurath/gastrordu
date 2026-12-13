import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'

vi.mock('next/font/google', () => {
  const font = (name: string) => () => ({ variable: `font-${name}`, className: `font-${name}` })
  return { Archivo: font('archivo'), Dancing_Script: font('dancing'), Source_Serif_4: font('serif') }
})

describe('global-error (errors in a root layout, e.g. site settings unreachable)', () => {
  it('renders a full Turkish error document with retry, without leaking the error message', async () => {
    const { default: GlobalError } = await import('../global-error')
    const err = Object.assign(new Error('connect ECONNREFUSED db-secret-host'), { digest: 'abc123' })
    const html = renderToStaticMarkup(<GlobalError error={err} retry={() => {}} />)
    expect(html).toMatch(/^<html lang="tr"[^>]*class="[^"]*font-archivo/)
    expect(html).toContain('data-scroll-behavior="smooth"')
    expect(html).toContain('<title>Bir sorun oluştu</title>')
    expect(html).toContain('Tekrar dene')
    expect(html).toContain('Hata kodu: abc123')
    expect(html).toContain('Sorunu bildir')
    expect(html).not.toContain('db-secret-host')
  })
})
