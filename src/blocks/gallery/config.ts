import type { Block } from 'payload'
import { anchorField } from '../anchor'

export const GalleryBlock: Block = {
  slug: 'gallery',
  imageURL: '/admin/blocks/gallery.webp',
  imageAltText: 'Galeri önizlemesi',
  labels: { singular: 'Galeri', plural: 'Galeriler' },
  fields: [
    { name: 'title', type: 'text', label: 'Başlık' },
    {
      name: 'source',
      type: 'select',
      label: 'Görsel kaynağı',
      defaultValue: 'selected',
      options: [
        { label: 'Seçtiğim görseller', value: 'selected' },
        { label: 'Bir kategorideki tüm görseller', value: 'category' },
      ],
    },
    {
      name: 'images',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      label: 'Görseller',
      admin: { condition: (_, sibling) => sibling?.source !== 'category' },
    },
    {
      name: 'category',
      type: 'select',
      label: 'Kategori',
      options: [
        { label: 'Lezzetler', value: 'food' },
        { label: 'Manzara', value: 'scenic' },
        { label: 'Afişler', value: 'poster' },
        { label: 'Etkinlik', value: 'event' },
        { label: 'Diğer', value: 'other' },
      ],
      admin: { condition: (_, sibling) => sibling?.source === 'category' },
    },
    {
      name: 'limit',
      type: 'number',
      label: 'En fazla kaç görsel?',
      min: 1,
      max: 60,
      defaultValue: 12,
      admin: { condition: (_, sibling) => sibling?.source === 'category' },
    },
    anchorField,
  ],
}
