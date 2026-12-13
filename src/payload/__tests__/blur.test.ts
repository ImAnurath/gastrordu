// @vitest-environment node
import sharp from 'sharp'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchPublicFile, makeBlurDataURL } from '../hooks/blur'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.unstubAllGlobals()
})

describe('makeBlurDataURL', () => {
  it('returns a tiny webp data URL (<1 KB) for a 64x64 PNG', async () => {
    const png = await sharp({
      create: { width: 64, height: 64, channels: 3, background: { r: 200, g: 80, b: 40 } },
    })
      .png()
      .toBuffer()
    const url = await makeBlurDataURL(png)
    expect(url.startsWith('data:image/webp;base64,')).toBe(true)
    expect(url.length).toBeLessThan(1024)
  })
})

describe('fetchPublicFile', () => {
  it('asks R2 for the encoded file name', async () => {
    vi.stubEnv('R2_PUBLIC_URL', 'https://r2.example')
    const fetchMock = vi.fn<typeof fetch>(async () => new Response('x'))
    vi.stubGlobal('fetch', fetchMock)
    expect((await fetchPublicFile('Şenlik, 50% #1.webp'))?.toString()).toBe('x')
    expect(fetchMock.mock.calls[0][0]).toBe('https://r2.example/%C5%9Eenlik%2C%2050%25%20%231.webp')
  })
})
