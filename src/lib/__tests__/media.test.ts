import { describe, expect, it } from 'vitest'
import type { Media } from '@/payload-types'
import { mediaPosition } from '../media'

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
