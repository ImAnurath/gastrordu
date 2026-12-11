import type { Block } from 'payload'
import { anchorField } from '../anchor'

export const AnnouncementsBlock: Block = {
  slug: 'announcements',
  imageURL: '/admin/blocks/announcements.webp',
  imageAltText: 'Duyuru bandı önizlemesi',
  labels: { singular: 'Duyuru bandı', plural: 'Duyuru bantları' },
  fields: [
    {
      name: 'mode',
      type: 'select',
      label: 'Hangi duyurular?',
      defaultValue: 'active',
      required: true,
      options: [
        { label: 'Güncel duyurular (otomatik)', value: 'active' },
        { label: 'Seçtiklerim', value: 'selected' },
      ],
      admin: {
        description:
          'Otomatik: son tarihi gelmemiş veya en fazla 30 gün önce sona ermiş duyurular gösterilir.',
      },
    },
    {
      name: 'items',
      type: 'relationship',
      relationTo: 'announcements',
      hasMany: true,
      label: 'Duyurular',
      admin: { condition: (_, sibling) => sibling?.mode === 'selected' },
    },
    anchorField,
  ],
}
