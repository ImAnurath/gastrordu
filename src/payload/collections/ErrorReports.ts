import type { CollectionConfig } from 'payload'
import { isSuperAdmin } from '../access'

const dayAndTime = { date: { pickerAppearance: 'dayAndTime' as const, displayFormat: 'd MMM yyyy HH:mm' } }

/**
 * Errors visitors ran into (spec §1c). Rows are only written server-side, by
 * `recordErrorReport` (with `overrideAccess: true`), from `onRequestError` and the
 * `/next/hata-bildir` route. `digest + path` is unique, enforced in that function.
 */
export const ErrorReports: CollectionConfig = {
  slug: 'error-reports',
  defaultSort: '-lastSeen',
  labels: { singular: 'Hata bildirimi', plural: 'Hata bildirimleri' },
  admin: {
    group: 'Ayarlar',
    description:
      'Sitede ziyaretçilerin karşılaştığı hatalar. Otomatik kaydedilir; ziyaretçi not eklediyse burada görünür.',
    useAsTitle: 'path',
    defaultColumns: ['status', 'path', 'count', 'lastSeen'],
  },
  access: {
    read: isSuperAdmin,
    create: () => false,
    update: isSuperAdmin,
    delete: isSuperAdmin,
  },
  fields: [
    {
      name: 'status',
      type: 'select',
      label: 'Durum',
      required: true,
      defaultValue: 'yeni',
      options: [
        { label: 'Yeni', value: 'yeni' },
        { label: 'İnceleniyor', value: 'inceleniyor' },
        { label: 'Çözüldü', value: 'cozuldu' },
      ],
    },
    { name: 'path', type: 'text', label: 'Sayfa', required: true, admin: { readOnly: true } },
    {
      name: 'digest',
      type: 'text',
      label: 'Hata kodu',
      required: true,
      index: true,
      admin: { readOnly: true },
    },
    {
      name: 'kind',
      type: 'select',
      label: 'Tür',
      required: true,
      options: [
        { label: 'Sunucu', value: 'server' },
        { label: 'Tarayıcı', value: 'client' },
      ],
      admin: { readOnly: true },
    },
    { name: 'count', type: 'number', label: 'Tekrar sayısı', defaultValue: 1, admin: { readOnly: true } },
    {
      name: 'firstSeen',
      type: 'date',
      label: 'İlk görülme',
      admin: { readOnly: true, ...dayAndTime },
    },
    {
      name: 'lastSeen',
      type: 'date',
      label: 'Son görülme',
      admin: { readOnly: true, ...dayAndTime },
    },
    {
      name: 'note',
      type: 'textarea',
      label: 'Ziyaretçi notu',
    },
    {
      name: 'message',
      type: 'textarea',
      label: 'Teknik mesaj',
      admin: { readOnly: true, description: 'Yalnızca burada görünür; ziyaretçiye gösterilmez.' },
    },
    { name: 'userAgent', type: 'text', label: 'Tarayıcı bilgisi', admin: { readOnly: true } },
  ],
}
