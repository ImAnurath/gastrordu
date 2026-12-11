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

/** Set by `slugRedirects`, which keeps its own redirects free of loops and chains. */
export const SLUG_REDIRECT_CONTEXT = 'slugRedirect'

/**
 * Hand-made redirects must not loop or chain: the target may be neither the source
 * itself nor an address that is redirected again (the editor gets the final address).
 */
const validateTo: TextFieldSingleValidation = async (value, { req, siblingData, id }) => {
  if (!isSafeRedirectPath(value)) return 'Hedef, sitenin içinden bir adres olmalıdır ve / ile başlamalıdır.'
  if (req?.context?.[SLUG_REDIRECT_CONTEXT]) return true
  if (value === (siblingData as RedirectDoc | undefined)?.from) return 'Yeni adres, eski adresle aynı olamaz.'
  const {
    docs: [next],
  } = await req.payload.find({
    collection: 'redirects',
    where: { and: [{ from: { equals: value } }, ...(id !== undefined ? [{ id: { not_equals: id } }] : [])] },
    limit: 1,
    depth: 0,
    req,
    overrideAccess: true,
  })
  if (!next) return true
  if (next.to === (siblingData as RedirectDoc | undefined)?.from) {
    return `Bu yönlendirme bir döngü oluşturur: ${value} zaten ${next.to} adresine yönlendiriliyor.`
  }
  return `Bu adres zaten başka bir adrese yönlendiriliyor (${value} → ${next.to}). Lütfen doğrudan son adresi yazın: ${next.to}`
}

type RedirectDoc = { id?: number; from?: string | null; to?: string | null }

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
      // A hand-made redirect from an address others point at: repoint them (no chains).
      async ({ doc, req, context }) => {
        if (context?.[SLUG_REDIRECT_CONTEXT]) return doc
        const { id, from, to } = doc as RedirectDoc
        if (!from || !to) return doc
        // Passing `context` with `req` merges it into req.context for good: restore it.
        const outerContext = req.context
        try {
          const repointed = await req.payload.update({
            collection: 'redirects',
            where: { and: [{ to: { equals: from } }, { id: { not_equals: id } }] },
            data: { to },
            req,
            overrideAccess: true,
            context: { [SLUG_REDIRECT_CONTEXT]: true },
          })
          if (repointed.errors?.length) {
            req.payload.logger.error({ errors: repointed.errors }, 'redirects: repointing a chain failed')
          }
          if (!context?.disableRevalidate) for (const r of repointed.docs) safeRevalidate(r.from)
        } finally {
          req.context = outerContext
        }
        return doc
      },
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
