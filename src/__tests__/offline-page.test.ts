// @vitest-environment node
import { readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const file = join(process.cwd(), 'public', 'offline.html')
const html = readFileSync(file, 'utf8')

describe('public/offline.html', () => {
  it('is self-contained Turkish with no external scripts or styles', () => {
    expect(html).toContain('lang="tr"')
    expect(html).toContain('<title>Çevrimdışı · GastroOrdu</title>')
    expect(html).toContain('Şu an internete bağlı değilsiniz.')
    expect(html).toContain('Bağlantınız gelince sayfa kendiliğinden yenilenir. Bu arada kaydedilmiş sayfalara bakabilirsiniz.')
    expect(html).toContain('Kaydedilmiş sayfalar')
    expect(html).toContain('Henüz kaydedilmiş sayfa yok.')
    expect(html).not.toMatch(/<script[^>]+src=/)
    expect(html).not.toMatch(/<link[^>]+stylesheet/)
  })
  it('reloads itself when the connection returns', () => expect(html).toMatch(/addEventListener\(['"]online['"]/))
  it('lists saved pages from the gastro-pages cache, festival first', () => {
    expect(html).toContain("caches.open('gastro-pages')")
    expect(html).toContain('/offline-urls.json')
  })
  it('never lists admin or api pages', () => {
    expect(html).toContain('(admin|api|next|serwist)')
  })
  it('stays small (precache budget)', () => expect(statSync(file).size).toBeLessThan(6000))
})
