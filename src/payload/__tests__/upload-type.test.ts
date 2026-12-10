import { describe, expect, it } from 'vitest'
import { DOC_MIME, IMAGE_MIME, VIDEO_MIME, uploadTypeMessage } from '../validation/uploads'

describe('uploadTypeMessage', () => {
  it('accepts an allowed type', () => {
    expect(uploadTypeMessage('image/jpeg', IMAGE_MIME)).toBe(true)
  })
  it('explains HEIC/HEIF', () => {
    const expected =
      "iPhone fotoğrafları (HEIC) desteklenmiyor. Fotoğrafı JPEG olarak kaydedin ya da iPhone'da Ayarlar > Kamera > Biçimler > En Uyumlu seçeneğini açın."
    expect(uploadTypeMessage('image/heic', IMAGE_MIME)).toBe(expected)
    expect(uploadTypeMessage('image/heif', IMAGE_MIME)).toBe(expected)
  })
  it('explains unsupported video', () => {
    const m = uploadTypeMessage('video/quicktime', [...IMAGE_MIME, ...VIDEO_MIME])
    expect(m).toContain('MP4')
    expect(m).toContain('YouTube')
  })
  it('names other disallowed types', () => {
    expect(uploadTypeMessage('application/zip', DOC_MIME)).toBe(
      'Bu dosya türüne izin verilmiyor (application/zip).',
    )
  })
})
