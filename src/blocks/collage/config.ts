import type { Block } from 'payload'
import { anchorField } from '../anchor'

export const CollageBlock: Block = {
  slug: 'collage',
  imageURL: '/admin/blocks/collage.webp',
  imageAltText: 'Kayan kolaj önizlemesi',
  labels: { singular: 'Kayan kolaj', plural: 'Kayan kolajlar' },
  fields: [
    { name: 'title', type: 'text', label: 'Başlık', defaultValue: 'Festivalde Neler Var?' },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: 'Görseller',
      admin: { description: 'Yatay kayan görsel şeridi.' },
    },
    {
      name: 'labels',
      type: 'array',
      label: 'Etiketler',
      labels: { singular: 'Etiket', plural: 'Etiketler' },
      admin: { description: 'Görsellerin altında kayan kısa yazılar (örn. etkinlik adları).' },
      fields: [{ name: 'label', type: 'text', label: 'Yazı', required: true }],
    },
    anchorField,
  ],
}
