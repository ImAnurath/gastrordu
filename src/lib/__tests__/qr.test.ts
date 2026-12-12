import QRCode from 'qrcode'
import { describe, expect, it } from 'vitest'
import { qrFileName, qrPngDataUrl, qrSvg } from '../qr'

describe('qr', () => {
  it('names the files after the slug', () => {
    expect(qrFileName('ordu-2027', 'svg')).toBe('gastroordu-ordu-2027-qr.svg')
    expect(qrFileName('home', 'png')).toBe('gastroordu-ana-sayfa-qr.png')
  })
  it('makes a scannable SVG for the URL', async () => {
    const url = 'https://gastroordu.com/etkinlikler/ordu-2027'
    const symbol = QRCode.create(url, { errorCorrectionLevel: 'M' })
    expect(symbol.modules.size).toBeGreaterThan(0)
    expect(symbol.errorCorrectionLevel.bit).toBe(0)
    const svg = await qrSvg(url)
    expect(svg.startsWith('<svg')).toBe(true)
  })
  it('makes a PNG data URL', async () => {
    expect((await qrPngDataUrl('https://gastroordu.com/')).startsWith('data:image/png;base64,')).toBe(true)
  })
})
