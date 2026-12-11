import type { Block } from 'payload'
import { anchorField } from '../anchor'

export const StatsBlock: Block = {
  slug: 'stats',
  imageURL: '/admin/blocks/stats.webp',
  imageAltText: 'Rakamlar önizlemesi',
  labels: { singular: 'Rakamlar', plural: 'Rakam bölümleri' },
  fields: [
    {
      name: 'items',
      type: 'array',
      label: 'Rakamlar',
      labels: { singular: 'Rakam', plural: 'Rakamlar' },
      maxRows: 6,
      admin: { description: 'En fazla 6 rakam ekleyebilirsiniz.' },
      fields: [
        { name: 'value', type: 'text', label: 'Değer', required: true, admin: { description: 'Örn. 50+' } },
        { name: 'label', type: 'text', label: 'Açıklama', required: true, admin: { description: 'Örn. Stant & Üretici' } },
      ],
    },
    anchorField,
  ],
}
