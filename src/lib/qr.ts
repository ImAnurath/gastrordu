import QRCode from 'qrcode'

/** Download file name: `home` becomes `ana-sayfa`. */
export const qrFileName = (slug: string, ext: 'svg' | 'png'): string =>
  `gastroordu-${slug === 'home' ? 'ana-sayfa' : slug}-qr.${ext}`

export const qrSvg = (url: string): Promise<string> =>
  QRCode.toString(url, { type: 'svg', errorCorrectionLevel: 'M', margin: 4 })

export const qrPngDataUrl = (url: string): Promise<string> =>
  QRCode.toDataURL(url, { type: 'image/png', width: 1024, errorCorrectionLevel: 'M', margin: 4 })
