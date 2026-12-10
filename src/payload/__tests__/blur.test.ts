// @vitest-environment node
import sharp from 'sharp'
import { describe, expect, it } from 'vitest'
import { makeBlurDataURL } from '../hooks/blur'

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
