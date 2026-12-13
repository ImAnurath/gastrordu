import { describe, expect, it } from 'vitest'
import type { Media } from '@/payload-types'
import { mediaDims, mediaSrcSet, mediaPosition } from '../media'

const m = (focalX: number | null | undefined, focalY: number | null | undefined) => ({ id: 1, focalX, focalY }) as Media

describe('mediaPosition', () => {
  it('turns the focal point into an object-position', () => {
    expect(mediaPosition(m(30, 70))).toBe('30% 70%')
    expect(mediaPosition(m(0, 100))).toBe('0% 100%')
  })

  it('is undefined when the photo is centred or has no focal point', () => {
    expect(mediaPosition(m(50, 50))).toBeUndefined()
    expect(mediaPosition(m(null, null))).toBeUndefined()
    expect(mediaPosition(m(undefined, 30))).toBeUndefined()
    expect(mediaPosition(m(Number.NaN, 30))).toBeUndefined()
    expect(mediaPosition({ id: 1, focalX: '30', focalY: 40 } as unknown as Media)).toBeUndefined()
  })

  it('clamps to 0..100', () => {
    expect(mediaPosition(m(-5, 140))).toBe('0% 100%')
  })

  it('is undefined for ids and missing media', () => {
    expect(mediaPosition(7)).toBeUndefined()
    expect(mediaPosition('7')).toBeUndefined()
    expect(mediaPosition(null)).toBeUndefined()
    expect(mediaPosition(undefined)).toBeUndefined()
  })
})

const size = (url: string | null, width: number | null) => ({ url, width })
const photo = (extra: Partial<Media> = {}) =>
  ({
    id: 1,
    url: '/api/media/file/a.jpg',
    width: 4000,
    height: 3000,
    sizes: {
      thumbnail: size('/api/media/file/a-400.webp', 400),
      card: size('/api/media/file/a-800.webp', 800),
      hero: size('/api/media/file/a-1920.webp', 1920),
    },
    ...extra,
  }) as Media

describe('mediaSrcSet', () => {
  it('lists the stored sizes with their real widths', () => {
    expect(mediaSrcSet(photo())).toBe('/api/media/file/a-400.webp 400w, /api/media/file/a-800.webp 800w, /api/media/file/a-1920.webp 1920w')
  })

  it('skips missing sizes and adds the original when there is no hero', () => {
    const small = photo({ width: 700, sizes: { thumbnail: size('/t.webp', 400) } })
    expect(mediaSrcSet(small)).toBe('/t.webp 400w, /api/media/file/a.jpg 700w')
  })

  it('does not add the original next to a hero, or when its width is unknown', () => {
    expect(mediaSrcSet(photo())).not.toContain('a.jpg')
    expect(mediaSrcSet(photo({ width: null, sizes: { thumbnail: size('/t.webp', 400) } }))).toBeUndefined()
  })

  it('ignores null urls and widths, and never prints null or undefined', () => {
    const odd = photo({ sizes: { thumbnail: size(null, 400), card: size('/c.webp', null), hero: size('/h.webp', 1920) } })
    expect(mediaSrcSet(odd)).toBeUndefined()
    const some = photo({ sizes: { thumbnail: size('/t.webp', 400), card: size(null, 800), hero: size('/h.webp', 1920) } })
    expect(mediaSrcSet(some)).toBe('/t.webp 400w, /h.webp 1920w')
    expect(mediaSrcSet(some)).not.toMatch(/null|undefined/)
  })

  it('is undefined with fewer than two candidates, for ids and for missing media', () => {
    expect(mediaSrcSet(photo({ sizes: { card: size('/c.webp', 800) } }))).toBe('/c.webp 800w, /api/media/file/a.jpg 4000w')
    expect(mediaSrcSet(photo({ sizes: undefined, width: null }))).toBeUndefined()
    expect(mediaSrcSet(7)).toBeUndefined()
    expect(mediaSrcSet(null)).toBeUndefined()
  })
})

describe('mediaSrcSet with awkward file names', () => {
  const two = (a: string, b: string) => mediaSrcSet(photo({ sizes: { thumbnail: size(a, 400), hero: size(b, 1920) } }))

  it('encodes spaces and commas, which would split the list', () => {
    expect(two('https://r2.example/Ordu, Altınordu sahili-400.webp', '/WhatsApp Image 2026-07-01-1920.webp')).toBe(
      'https://r2.example/Ordu%2C%20Altınordu%20sahili-400.webp 400w, /WhatsApp%20Image%202026-07-01-1920.webp 1920w',
    )
  })

  it('does not encode an encoded URL again', () => {
    expect(two('/Ordu%2C%20%C5%9Eenlik%20%231%20%2550-400.webp', '/b.webp')).toBe('/Ordu%2C%20%C5%9Eenlik%20%231%20%2550-400.webp 400w, /b.webp 1920w')
  })
})

describe('mediaDims', () => {
  it('is the original size', () => {
    expect(mediaDims(photo())).toEqual({ width: 4000, height: 3000 })
  })

  // Payload stores a phone photo's size as the camera wrote it, before turning it upright.
  it('swaps the sides of a photo that was turned upright', () => {
    const turned = photo({ sizes: { card: { url: '/c.webp', width: 800, height: 1067 } } })
    expect(mediaDims(turned)).toEqual({ width: 3000, height: 4000 })
    const upright = photo({ sizes: { card: { url: '/c.webp', width: 800, height: 600 } } })
    expect(mediaDims(upright)).toEqual({ width: 4000, height: 3000 })
  })

  it('is undefined when the size is unknown, or for ids and missing media', () => {
    expect(mediaDims(photo({ height: null }))).toBeUndefined()
    expect(mediaDims(photo({ width: 0 }))).toBeUndefined()
    expect(mediaDims(7)).toBeUndefined()
    expect(mediaDims(undefined)).toBeUndefined()
  })
})
