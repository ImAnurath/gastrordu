// @vitest-environment node
import { describe, expect, it, vi } from 'vitest'
import { TRANSPARENT_IMAGE, fetchImage, transparentImageResponse } from '../images'

const R2 = 'https://media.example.com'

describe('fetchImage', () => {
  it('fetches R2 photos in CORS mode and caches them when allowed', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response('img', { status: 200 }))
    const out = await fetchImage(new Request(`${R2}/bucket/a.jpg`), R2, fetchFn)
    expect(fetchFn.mock.calls[0][0]).toMatchObject({ mode: 'cors', credentials: 'omit' })
    expect(out.cacheable).toBe(true)
  })

  it('falls back to a plain (uncached) fetch when R2 has no CORS rule', async () => {
    const fetchFn = vi.fn().mockRejectedValueOnce(new TypeError('CORS')).mockResolvedValueOnce(new Response(null, { status: 200 }))
    const out = await fetchImage(new Request(`${R2}/bucket/a.jpg`), R2, fetchFn)
    expect(fetchFn).toHaveBeenCalledTimes(2)
    expect(out.cacheable).toBe(false)
  })

  it('does not cache a failed R2 answer', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response('missing', { status: 404 }))
    expect((await fetchImage(new Request(`${R2}/bucket/a.jpg`), R2, fetchFn)).cacheable).toBe(false)
  })

  it('fetches same-origin photos normally and caches a 200', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response('img', { status: 200 }))
    const request = new Request('https://gastroordu.com/api/media/file/a.jpg')
    expect((await fetchImage(request, R2, fetchFn)).cacheable).toBe(true)
    expect(fetchFn).toHaveBeenCalledWith(request)
  })

  it('does not cache a failed same-origin answer', async () => {
    const fetchFn = vi.fn().mockResolvedValue(new Response('err', { status: 500 }))
    expect((await fetchImage(new Request('https://gastroordu.com/api/media/file/a.jpg'), R2, fetchFn)).cacheable).toBe(false)
  })

  it('lets a network error through (the worker answers with a transparent image)', async () => {
    const fetchFn = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
    await expect(fetchImage(new Request('https://gastroordu.com/api/media/file/a.jpg'), R2, fetchFn)).rejects.toThrow()
  })
})

describe('transparentImageResponse', () => {
  it('is a 1x1 transparent GIF', async () => {
    expect(TRANSPARENT_IMAGE).toMatch(/^data:image\/gif;base64,/)
    const res = transparentImageResponse()
    expect(res.status).toBe(200)
    expect(res.headers.get('content-type')).toBe('image/gif')
    const bytes = new Uint8Array(await res.arrayBuffer())
    expect(String.fromCharCode(...bytes.slice(0, 6))).toBe('GIF89a')
    expect(bytes[6] | (bytes[7] << 8)).toBe(1) // width
    expect(bytes[8] | (bytes[9] << 8)).toBe(1) // height
  })
})
