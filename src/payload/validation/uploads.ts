import { ValidationError, type CollectionBeforeValidateHook } from 'payload'

export const IMAGE_MIME: readonly string[] = ['image/jpeg', 'image/png', 'image/webp', 'image/avif']
export const VIDEO_MIME: readonly string[] = ['video/mp4', 'video/webm']
export const DOC_MIME: readonly string[] = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
]

/** Tests write to their own folder so they never clash with (or delete) files of the dev database. */
export const uploadDir = (kind: 'media' | 'documents'): string =>
  process.env.NODE_ENV === 'test' ? `.uploads-test/${kind}` : `.uploads/${kind}`

const MB = 1024 * 1024
export const MAX_BYTES = {
  image: 15 * MB,
  video: 500 * MB,
  document: 25 * MB,
}

/**
 * Some browsers (Windows Chrome without the HEIF codec) report an empty or generic
 * type for iPhone photos; the file extension still tells them apart.
 */
export const effectiveMimeType = (mimeType: string | undefined, filename: string | undefined): string => {
  const type = mimeType ?? ''
  if (type && type !== 'application/octet-stream') return type
  if (filename && /\.(heic|heif)$/i.test(filename)) return 'image/heic'
  return type
}

export const uploadTypeMessage = (mimeType: string, allowed: readonly string[]): true | string => {
  if (allowed.includes(mimeType)) return true
  if (mimeType === 'image/heic' || mimeType === 'image/heif') {
    return "iPhone fotoğrafları (HEIC) desteklenmiyor. Fotoğrafı JPEG olarak kaydedin ya da iPhone'da Ayarlar > Kamera > Biçimler > En Uyumlu seçeneğini açın."
  }
  if (mimeType.startsWith('video/')) {
    return 'Bu video biçimi desteklenmiyor. Videoyu MP4 biçimine dönüştürüp yükleyin ya da videoyu YouTube bağlantısı olarak ekleyin.'
  }
  return `Bu dosya türüne izin verilmiyor (${mimeType || 'bilinmeyen'}).`
}

const LIMIT_LABEL = { image: '15 MB', video: '500 MB', document: '25 MB' } as const

export const checkFileSize = (mimeType: string, filesize: number): true | string => {
  const kind = IMAGE_MIME.includes(mimeType)
    ? 'image'
    : VIDEO_MIME.includes(mimeType)
      ? 'video'
      : DOC_MIME.includes(mimeType)
        ? 'document'
        : null
  if (!kind) return uploadTypeMessage(mimeType, [])
  if (filesize > MAX_BYTES[kind]) {
    return `Dosya çok büyük. Bu türdeki dosyalar en fazla ${LIMIT_LABEL[kind]} olabilir.`
  }
  return true
}

const fail = (message: string, req: Parameters<CollectionBeforeValidateHook>[0]['req']): never => {
  throw new ValidationError({ errors: [{ message, path: 'file' }], req })
}

// Works for client uploads too: the server then only sees metadata
// (`mimeType`, `filesize`) in `data`, not the file itself.
// Create: metadata is mandatory (fails closed). Update: only checked when the
// file is being replaced; partial updates (e.g. alt text) pass.
export const enforceFileSize: CollectionBeforeValidateHook = ({ data, operation, req }) => {
  const mimeType = data?.mimeType ?? req.file?.mimetype
  const filesize = data?.filesize ?? req.file?.size
  const hasFile = Boolean(mimeType) || typeof filesize === 'number'
  if (!hasFile && operation !== 'create') return data
  if (!mimeType || typeof filesize !== 'number') {
    return fail('Dosya bilgisi eksik. Lütfen dosyayı yeniden yükleyin.', req)
  }
  const result = checkFileSize(mimeType, filesize)
  if (result !== true) fail(result, req)
  return data
}
