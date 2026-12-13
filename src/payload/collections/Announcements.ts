import type { CollectionConfig } from 'payload'
import { linkGroup } from '../fields/link'
import { updatedByField } from '../hooks/setUpdatedBy'
import { contentAccess, contentHooks, contentVersions } from './_shared'

export const Announcements: CollectionConfig = {
  slug: 'announcements',
  labels: { singular: 'Duyuru', plural: 'Duyurular' },
  admin: { group: 'İçerik',
    description: 'Ana sayfadaki duyuru şeridinde görünen kısa duyurular. Son tarihi geçen duyuru otomatik olarak "sona erdi" olur.', useAsTitle: 'title', defaultColumns: ['title', 'deadline', '_status'] },
  access: contentAccess,
  versions: contentVersions,
  hooks: contentHooks('announcements'),
  fields: [
    { name: 'title', type: 'text', label: 'Başlık', required: true },
    {
      name: 'endedTitle',
      type: 'text',
      label: 'Süre dolunca başlık',
      admin: { description: 'Son tarih geçtikten sonra gösterilecek başlık.' },
    },
    {
      name: 'deadline',
      type: 'date',
      label: 'Son tarih ve saat',
      admin: {
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMM yyyy HH:mm' },
        description: 'Saat, İstanbul saatine göre girilir.',
      },
      timezone: {
        defaultTimezone: 'Europe/Istanbul',
        supportedTimezones: [{ label: 'İstanbul', value: 'Europe/Istanbul' }],
      },
    },
    {
      name: 'deadlineLabel',
      type: 'text',
      label: 'Son tarih etiketi',
      admin: { description: 'Boş bırakırsanız son tarihten otomatik yazılır (örn. "Son gün 24 Temmuz"). Kendi metninizi yazarsanız o gösterilir.' },
    },
    linkGroup('link'),
    { name: 'relatedEvent', type: 'relationship', relationTo: 'events', label: 'İlgili etkinlik' },
    updatedByField,
  ],
}
