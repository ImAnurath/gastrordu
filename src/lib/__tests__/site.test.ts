import { describe, expect, it } from 'vitest'
import type { SiteSetting } from '@/payload-types'
import { toNavLinks, toShell } from '../site'

const ref = (relationTo: 'pages' | 'events' | 'news', slug: string, title: string) => ({
  type: 'internal' as const,
  reference: { relationTo, value: { id: 1, slug, title } },
})

describe('toNavLinks', () => {
  it('resolves internal + external links, falls back to the referenced title, drops unresolved/unsafe ones', () => {
    const links = toNavLinks([
      { link: { ...ref('pages', 'home', 'Anasayfa'), label: 'Ana Sayfa' } },
      { link: ref('pages', 'lezzetler', 'Lezzetler') },
      { link: { type: 'internal', reference: { relationTo: 'pages', value: 7 }, label: 'Kırık' } },
      { link: { type: 'external', url: 'javascript:alert(1)', label: 'Kötü' } },
      { link: { type: 'external', url: 'https://ktb.gov.tr', label: 'Bakanlık' } },
      { link: null },
    ] as never)
    expect(links).toEqual([
      { label: 'Ana Sayfa', href: '/' },
      { label: 'Lezzetler', href: '/lezzetler' },
      { label: 'Bakanlık', href: 'https://ktb.gov.tr' },
    ])
  })
})

describe('toShell', () => {
  it('falls back sensibly on an empty settings doc', () => {
    const shell = toShell({} as SiteSetting)
    expect(shell.header).toEqual({ siteName: 'GastroOrdu', logoUrl: null, menu: [], topBar: { text: null, socials: [] } })
    expect(shell.footer.quickLinks).toEqual([])
    expect(shell.footer.socials).toEqual([])
  })

  it('maps logo, socials (safe URLs only) and contact', () => {
    const shell = toShell({
      siteName: 'Ordu Gastronomi Festivali',
      logo: { id: 1, url: '/media/logo.png', alt: 'Logo' },
      socials: [
        { platform: 'instagram', url: 'https://instagram.com/x' },
        { platform: 'x', url: 'javascript:alert(1)' },
      ],
      contact: { address: 'Tayfun Gürsoy Parkı, Altınordu / Ordu', phone: '0452 223 12 12', email: 'a@b.tr' },
    } as unknown as SiteSetting)
    expect(shell.header.logoUrl).toBe('/media/logo.png')
    expect(toShell({ logo: { id: 1, url: '/media/logo.png', sizes: { thumbnail: { url: '/media/logo-400.webp', width: 400 } } } } as unknown as SiteSetting).header.logoUrl).toBe(
      '/media/logo-400.webp',
    )
    expect(shell.header.topBar.socials).toEqual([{ label: 'Instagram', href: 'https://instagram.com/x' }])
    expect(shell.header.topBar.text).toBe('Tayfun Gürsoy Parkı, Altınordu / Ordu')
    expect(shell.footer.contact.email).toBe('a@b.tr')
  })
})
