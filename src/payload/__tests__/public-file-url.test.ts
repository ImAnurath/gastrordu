// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { publicFileURL } from '../publicFileURL'

beforeEach(() => vi.stubEnv('R2_PUBLIC_URL', 'https://r2.example/kova'))
afterEach(() => vi.unstubAllEnvs())

describe('publicFileURL', () => {
  it.each([
    ['plain.webp', 'plain.webp'],
    ['WhatsApp Image 2026-07-01.webp', 'WhatsApp%20Image%202026-07-01.webp'],
    ['Ordu, Altınordu sahili.webp', 'Ordu%2C%20Alt%C4%B1nordu%20sahili.webp'],
    ['Afiş #1.webp', 'Afi%C5%9F%20%231.webp'],
    ['%50 indirim.webp', '%2550%20indirim.webp'],
  ])('encodes %s, and the address leads back to that name', (filename, encoded) => {
    const url = publicFileURL({ filename })
    expect(url).toBe(`https://r2.example/kova/${encoded}`)
    expect(decodeURIComponent(new URL(url).pathname)).toBe(`/kova/${filename}`)
  })

  it('encodes each part of the prefix and keeps the slashes', () => {
    expect(publicFileURL({ filename: 'a.webp', prefix: 'yaz şenliği/2026, #1' })).toBe(
      'https://r2.example/kova/yaz%20%C5%9Fenli%C4%9Fi/2026%2C%20%231/a.webp',
    )
    expect(publicFileURL({ filename: 'a.webp', prefix: '' })).toBe('https://r2.example/kova/a.webp')
  })
})
