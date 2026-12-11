import { describe, expect, it, vi } from 'vitest'
import { checkUploadType } from '../hooks/checkUploadType'
import { DOC_MIME, effectiveMimeType, IMAGE_MIME, VIDEO_MIME, uploadTypeMessage } from '../validation/uploads'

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

describe('effectiveMimeType', () => {
  it('keeps a specific type', () => {
    expect(effectiveMimeType('image/jpeg', 'a.heic')).toBe('image/jpeg')
  })
  it.each(['', 'application/octet-stream', undefined])('maps .HEIC/.heif to image/heic for type %j', (t) => {
    expect(effectiveMimeType(t, 'IMG_1.HEIC')).toBe('image/heic')
    expect(effectiveMimeType(t, 'IMG_1.heif')).toBe('image/heic')
  })
  it('leaves other generic files alone', () => {
    expect(effectiveMimeType('', 'a.zip')).toBe('')
  })
})

describe('checkUploadType hook', () => {
  const run = (file: Record<string, string> | undefined, data?: Record<string, string>) =>
    (checkUploadType(IMAGE_MIME) as unknown as (a: unknown) => unknown)({
      operation: 'create',
      args: { req: { file }, data },
    })
  it('gives the Turkish HEIC message for an empty type with a .heic name (multipart)', () => {
    expect(() => run({ mimetype: '', name: 'IMG_1.heic' })).toThrow()
  })
  it('gives the Turkish HEIC message for client uploads carrying only filename metadata', () => {
    expect(() => run(undefined, { mimeType: '', filename: 'IMG_1.HEIC' })).toThrow()
  })
  it('translates the field-invalid toast with req.t', () => {
    const t = vi.fn(() => 'Lütfen geçersiz alanı düzeltin:')
    const hook = checkUploadType(IMAGE_MIME) as unknown as (a: unknown) => unknown
    let caught: Error | undefined
    try {
      hook({
        operation: 'create',
        args: { req: { file: { mimetype: '', name: 'IMG_1.heic' }, t } },
      })
    } catch (e) {
      caught = e as Error
    }
    expect(caught?.message.startsWith('Lütfen geçersiz alanı düzeltin:')).toBe(true)
    expect(caught?.message).toBe('Lütfen geçersiz alanı düzeltin: Dosya')
    expect(t).toHaveBeenCalledWith('error:followingFieldsInvalid', expect.anything())
  })
  it('passes an unknown empty-type file through to Payload', () => {
    expect(() => run({ mimetype: '', name: 'x.bin' })).not.toThrow()
  })
})
