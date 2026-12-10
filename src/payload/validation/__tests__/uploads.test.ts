import { describe, expect, it } from 'vitest'
import { checkFileSize } from '../uploads'

const MB = 1024 * 1024

describe('checkFileSize', () => {
  it('rejects images over 15 MB', () => {
    expect(checkFileSize('image/jpeg', 16 * MB)).toContain('15 MB')
  })
  it('accepts images under the cap', () => {
    expect(checkFileSize('image/jpeg', 2 * MB)).toBe(true)
  })
  it('enforces the video cap', () => {
    expect(checkFileSize('video/mp4', 400 * MB)).toBe(true)
    expect(typeof checkFileSize('video/mp4', 501 * MB)).toBe('string')
  })
  it('rejects documents over 25 MB', () => {
    expect(checkFileSize('application/pdf', 26 * MB)).toContain('25 MB')
  })
  it('accepts docx and xlsx documents', () => {
    expect(
      checkFileSize('application/vnd.openxmlformats-officedocument.wordprocessingml.document', MB),
    ).toBe(true)
    expect(
      checkFileSize('application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', MB),
    ).toBe(true)
  })
  it('rejects quicktime with a helpful message', () => {
    const r = checkFileSize('video/quicktime', MB)
    expect(r).toContain('MP4')
    expect(r).toContain('YouTube')
  })
  it('rejects disallowed types such as SVG', () => {
    expect(typeof checkFileSize('image/svg+xml', 1000)).toBe('string')
  })
})
