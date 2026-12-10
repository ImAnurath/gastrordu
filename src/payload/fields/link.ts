import type { Field } from 'payload'
import { isSafeUrl, validateUrl } from '../validation/url'

export type LinkValue = {
  type?: 'internal' | 'external' | null
  reference?: {
    relationTo: 'pages' | 'events' | 'news'
    value: string | number | { slug?: string | null }
  } | null
  url?: string | null
  label?: string | null
}

/** Links may point outside the site, to mailto:/tel:, or to site paths such as /etkinlikler (archive routes have no document). */
const LINK_URL_OPTS = { allowMailTel: true, allowRelative: true } as const

export const linkGroup = (name = 'link', label = 'Bağlantı'): Field => ({
  name,
  type: 'group',
  label,
  fields: [
    {
      name: 'type',
      type: 'radio',
      label: 'Bağlantı türü',
      defaultValue: 'internal',
      options: [
        { label: 'Site içi sayfa', value: 'internal' },
        { label: 'Dış bağlantı / site yolu', value: 'external' },
      ],
    },
    {
      name: 'reference',
      type: 'relationship',
      relationTo: ['pages', 'events', 'news'],
      label: 'Sayfa',
      admin: { condition: (_, sibling) => sibling?.type !== 'external' },
    },
    {
      name: 'url',
      type: 'text',
      label: 'Web adresi (URL)',
      validate: validateUrl({
        ...LINK_URL_OPTS,
        requiredWhen: (sibling) => (sibling as { type?: string } | undefined)?.type === 'external',
      }),
      admin: {
        description: 'https:// ile başlayan tam adres veya sitedeki bir sayfa için / ile başlayan yol (örn. /etkinlikler).',
        condition: (_, sibling) => sibling?.type === 'external',
      },
    },
    { name: 'label', type: 'text', label: 'Yazı' },
  ],
})

const PREFIX = { events: '/etkinlikler', news: '/haberler' } as const

export const resolveLinkHref = (link: LinkValue | null | undefined): string | null => {
  if (!link) return null
  if (link.type === 'external') {
    return link.url && isSafeUrl(link.url, LINK_URL_OPTS) ? link.url : null
  }
  const ref = link.reference
  if (!ref || typeof ref.value !== 'object' || !ref.value?.slug) return null
  const slug = ref.value.slug
  if (ref.relationTo === 'pages') return slug === 'home' ? '/' : `/${slug}`
  return `${PREFIX[ref.relationTo]}/${slug}`
}
