import type { CollectionConfig, DateFieldValidation } from 'payload'
import { layoutBlocks } from '../../blocks'
import { seoGroup } from '../fields/seo'
import { slugField } from '../fields/slug'
import { updatedByField } from '../hooks/setUpdatedBy'
import { previewUrl } from '../../lib/preview'
import { contentAccess, contentHooks, contentVersions } from './_shared'

const dayOnly = { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } as const

export const Events: CollectionConfig = {
  slug: 'events',
  labels: { singular: 'Etkinlik', plural: 'Etkinlikler' },
  admin: {
    group: 'İçerik',
    description: 'Festival ve etkinlikler. Bitiş tarihi geçen etkinlik otomatik olarak "Geçmiş Etkinlikler" bölümüne taşınır.',
    components: { edit: { beforeDocumentControls: ['/payload/components/QrButton#QrButton'] } },
    useAsTitle: 'title',
    defaultColumns: ['title', 'startDate', 'endDate', 'featured', '_status'],
    preview: (doc) => previewUrl('events', doc?.slug as string | undefined),
  },
  access: contentAccess,
  versions: contentVersions,
  hooks: contentHooks('events'),
  fields: [
    { name: 'title', type: 'text', label: 'Başlık', required: true },
    slugField(),
    { name: 'startDate', type: 'date', label: 'Başlangıç tarihi', required: true, admin: { date: dayOnly } },
    {
      name: 'endDate',
      type: 'date',
      label: 'Bitiş tarihi',
      required: true,
      admin: { date: dayOnly, description: 'Bu günün sonunda etkinlik "geçmiş" sayılır.' },
      validate: ((value: string | null | undefined, { siblingData }: { siblingData: unknown }) => {
        const start = (siblingData as { startDate?: string })?.startDate
        if (!value) return 'Bitiş tarihi zorunludur.'
        if (start && new Date(value) < new Date(start)) {
          return 'Bitiş tarihi başlangıç tarihinden önce olamaz.'
        }
        return true
      }) as DateFieldValidation,
    },
    { name: 'venue', type: 'text', label: 'Mekan' },
    { name: 'address', type: 'text', label: 'Adres' },
    { name: 'summary', type: 'textarea', label: 'Kısa özet' },
    { name: 'coverImage', type: 'upload', relationTo: 'media', label: 'Kapak görseli' },
    { name: 'motto', type: 'text', label: 'Slogan', admin: { description: 'İsteğe bağlı kısa slogan.' } },
    {
      name: 'featured',
      type: 'checkbox',
      label: 'Öne çıkan',
      defaultValue: false,
      admin: { description: 'Ana sayfada öne çıkarılır.' },
    },
    {
      name: 'program',
      type: 'array',
      label: 'Program',
      labels: { singular: 'Program maddesi', plural: 'Program maddeleri' },
      fields: [
        { name: 'date', type: 'date', label: 'Gün', required: true, admin: { date: dayOnly } },
        {
          name: 'time',
          type: 'text',
          label: 'Saat',
          admin: { description: 'SS:DD biçiminde, örn. 14:30', placeholder: '14:30' },
          validate: (value: string | null | undefined) =>
            !value || /^([01]\d|2[0-3]):[0-5]\d$/.test(value)
              ? true
              : 'Saat SS:DD biçiminde olmalıdır (örn. 14:30).',
        },
        { name: 'title', type: 'text', label: 'Başlık', required: true },
        { name: 'description', type: 'textarea', label: 'Açıklama' },
        { name: 'location', type: 'text', label: 'Konum' },
      ],
    },
    { name: 'layout', type: 'blocks', label: 'Sayfa bölümleri', labels: { singular: 'Bölüm', plural: 'Bölümler' }, blocks: layoutBlocks },
    seoGroup,
    updatedByField,
  ],
}
