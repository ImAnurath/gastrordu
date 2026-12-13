import type { SiteSetting } from '@/payload-types'
import { mediaUrl } from '@/lib/media'
import { resolveLinkHref, type LinkValue } from '@/payload/fields/link'
import { isSafeUrl } from '@/payload/validation/url'

export type NavLink = { label: string; href: string }

const DEFAULT_SITE_NAME = 'GastroOrdu'

const PLATFORM_LABEL: Record<string, string> = {
  instagram: 'Instagram',
  facebook: 'Facebook',
  x: 'X',
  youtube: 'YouTube',
}

/** Link groups → `{ label, href }`; label falls back to the referenced doc's title. Unresolved/unsafe links are dropped. */
export const toNavLinks = (items: { link?: LinkValue | null }[] | null | undefined): NavLink[] => {
  const out: NavLink[] = []
  for (const item of items ?? []) {
    const href = resolveLinkHref(item?.link)
    if (!href) continue
    const value = item.link?.reference?.value
    const refTitle = typeof value === 'object' && value !== null ? (value as { title?: string | null }).title : null
    const label = item.link?.label || refTitle
    if (label) out.push({ label, href })
  }
  return out
}

export type HeaderData = {
  siteName: string
  logoUrl: string | null
  menu: NavLink[]
  topBar: { text: string | null; socials: NavLink[] }
}

export type FooterData = {
  siteName: string
  about: string | null
  quickLinks: NavLink[]
  socials: NavLink[]
  contact: { address: string | null; phone: string | null; email: string | null; web: string | null }
  sponsors: { tier: string | null; names: string[] }[]
}

/** Site settings → the props of the site shell (header + footer). Tolerates an empty doc. */
export const toShell = (s: SiteSetting): { header: HeaderData; footer: FooterData } => {
  const siteName = s.siteName || DEFAULT_SITE_NAME
  const socials: NavLink[] = (s.socials ?? [])
    .filter((x) => isSafeUrl(x.url))
    .map((x) => ({ label: PLATFORM_LABEL[x.platform] ?? x.platform, href: x.url }))
  const address = s.contact?.address?.trim() || null
  const web = s.contact?.web && isSafeUrl(s.contact.web) ? s.contact.web : null
  return {
    header: {
      siteName,
      logoUrl: mediaUrl(s.logo, 'thumbnail'),
      menu: toNavLinks(s.menu as { link?: LinkValue | null }[] | null),
      topBar: { text: address, socials },
    },
    footer: {
      siteName,
      about: s.footer?.about || null,
      quickLinks: toNavLinks(s.footer?.quickLinks as { link?: LinkValue | null }[] | null),
      socials,
      contact: { address, phone: s.contact?.phone || null, email: s.contact?.email || null, web },
      sponsors: (s.sponsors ?? [])
        .map((sp) => ({ tier: sp.tier || null, names: (sp.names ?? []).filter(Boolean) }))
        .filter((sp) => sp.names.length > 0),
    },
  }
}
