import type { Block } from 'payload'
import { anchorField } from '../anchor'

export const EventsListBlock: Block = {
  slug: 'eventsList',
  imageURL: '/admin/blocks/eventsList.webp',
  imageAltText: 'Etkinlik listesi önizlemesi',
  labels: { singular: 'Etkinlik listesi', plural: 'Etkinlik listeleri' },
  fields: [
    { name: 'title', type: 'text', label: 'Başlık' },
    {
      name: 'mode',
      type: 'select',
      label: 'Hangi etkinlikler?',
      defaultValue: 'upcoming',
      required: true,
      options: [
        { label: 'Yaklaşan etkinlikler', value: 'upcoming' },
        { label: 'Geçmiş etkinlikler', value: 'past' },
        { label: 'Öne çıkan etkinlikler', value: 'featured' },
        { label: 'Tümü (yaklaşan ve geçmiş ayrı gösterilir)', value: 'all' },
      ],
    },
    {
      name: 'limit',
      type: 'number',
      label: 'En fazla kaç etkinlik',
      defaultValue: 6,
      min: 1,
      max: 50,
      admin: { description: 'Listede gösterilecek en fazla etkinlik sayısı.' },
    },
    anchorField,
  ],
}
