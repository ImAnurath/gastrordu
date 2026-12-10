import { describe, it, expect } from 'vitest'
import { toEmbedUrl } from '../video'

describe('toEmbedUrl', () => {
  it('converts youtube watch URLs to nocookie embeds', () => {
    expect(toEmbedUrl('https://www.youtube.com/watch?v=abc123XYZ_-')).toBe(
      'https://www.youtube-nocookie.com/embed/abc123XYZ_-',
    )
  })
  it('handles youtu.be and shorts', () => {
    expect(toEmbedUrl('https://youtu.be/abc')).toBe('https://www.youtube-nocookie.com/embed/abc')
    expect(toEmbedUrl('https://www.youtube.com/shorts/abc')).toBe('https://www.youtube-nocookie.com/embed/abc')
  })
  it('converts vimeo URLs', () => {
    expect(toEmbedUrl('https://vimeo.com/123456')).toBe('https://player.vimeo.com/video/123456')
  })
  it('rejects other hosts, lookalikes, and garbage', () => {
    expect(toEmbedUrl('https://evil.example/x')).toBeNull()
    expect(toEmbedUrl('https://youtube.com.evil.example/watch?v=abc')).toBeNull()
    expect(toEmbedUrl('javascript:alert(1)')).toBeNull()
    expect(toEmbedUrl('not a url')).toBeNull()
    expect(toEmbedUrl('https://www.youtube.com/watch')).toBeNull()
  })
  it('rejects injected ids and non-numeric vimeo paths', () => {
    expect(toEmbedUrl('https://www.youtube.com/watch?v=abc?autoplay=1')).toBeNull()
    expect(toEmbedUrl('https://www.youtube.com/watch?v=a/../b')).toBeNull()
    expect(toEmbedUrl('https://vimeo.com/channels/staffpicks')).toBeNull()
    expect(toEmbedUrl('https://vimeo.com/abc')).toBeNull()
  })
})
