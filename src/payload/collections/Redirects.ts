import type { CollectionConfig, TextFieldSingleValidation } from 'payload'
import { isSafeRedirectPath } from '../../lib/preview'
import { isSuperAdmin } from '../access'
import { RESERVED_SLUGS, validateSlug } from '../fields/slug'
import { safeRevalidate } from '../hooks/revalidate'

/**
 * Only the three content route shapes can be redirect sources (`/x`, `/etkinlikler/x`,
 * `/haberler/x`): those routes look redirects up on a miss. Top-level `x` may not be a
 * reserved segment (`/admin`, `/etkinlikler`, `/home`, ...).
 */
export const isContentPath = (path: string): boolean => {
  const parts = path.split('/')
  if (parts[0] !== '') return false
  if (parts.length === 2) return validateSlug(parts[1], RESERVED_SLUGS) === true
  if (parts.length === 3 && (parts[1] === 'etkinlikler' || parts[1] === 'haberler')) {
    return validateSlug(parts[2], []) === true
  }
  return false
}

const validateFrom: TextFieldSingleValidation = (value) =>
  typeof value === 'string' && isContentPath(value)
    ? true
    : 'Yalnızca sayfa, etkinlik veya haber adresleri yönlendirilebilir (örn. /etkinlikler/eski-adres).'

const validateTo: TextFieldSingleValidation = (value) =>
  isSafeRedirectPath(value) ? true : 'Hedef, sitenin içinden bir adres olmalıdır ve / ile başlamalıdır.'

type RedirectDoc = { from?: string | null }

export const Redirects: CollectionConfig = {
  slug: 'redirects',
  labels: { singular: 'Yönlendirme', plural: 'Yönlendirmeler' },
  admin: {
    group: 'Ayarlar',
    description:
      'Eski web adreslerini yenisine yönlendirir. Bir sayfanın web adresi değiştiğinde otomatik eklenir.',
    useAsTitle: 'from',
    defaultColumns: ['from', 'to', 'reason'],
  },
  access: {
    // Public pages look redirects up server-side.
    read: () => true,
    create: isSuperAdmin,
    update: isSuperAdmin,
    delete: isSuperAdmin,
  },
  hooks: {
    // The slug routes cache their 404 / redirect response: drop it for the source path.
    afterChange: [
      ({ doc, previousDoc, context }) => {
        if (context?.disableRevalidate) return doc
        const from = (doc as RedirectDoc).from
        const previousFrom = (previousDoc as RedirectDoc | undefined)?.from
        if (from) safeRevalidate(from)
        if (previousFrom && previousFrom !== from) safeRevalidate(previousFrom)
        return doc
      },
    ],
    afterDelete: [
      ({ doc, context }) => {
        if (context?.disableRevalidate) return doc
        const from = (doc as RedirectDoc).from
        if (from) safeRevalidate(from)
        return doc
      },
    ],
  },
  fields: [
    {
      name: 'from',
      type: 'text',
      label: 'Eski adres',
      required: true,
      unique: true,
      index: true,
      validate: validateFrom,
      admin: { description: 'Örn. /etkinlikler/eski-adres' },
    },
    {
      name: 'to',
      type: 'text',
      label: 'Yeni adres',
      required: true,
      validate: validateTo,
      admin: { description: 'Örn. /etkinlikler/yeni-adres' },
    },
    {
      name: 'reason',
      type: 'select',
      label: 'Neden',
      defaultValue: 'manual',
      options: [
        { label: 'Web adresi değişti', value: 'slug-change' },
        { label: 'Elle eklendi', value: 'manual' },
      ],
    },
  ],
}
