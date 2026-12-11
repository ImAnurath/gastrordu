import type { Block } from 'payload'
import { anchorField } from '../anchor'

export const NewsListBlock: Block = {
  slug: 'newsList',
  imageURL: '/admin/blocks/newsList.webp',
  imageAltText: 'Haber listesi önizlemesi',
  labels: { singular: 'Haber listesi', plural: 'Haber listeleri' },
  fields: [
    { name: 'title', type: 'text', label: 'Başlık' },
    {
      name: 'limit',
      type: 'number',
      label: 'En fazla kaç haber',
      defaultValue: 3,
      min: 0,
      admin: { description: 'En yeni haberler gösterilir. Hepsini göstermek için 0 yazın.' },
    },
    {
      name: 'showMoreLink',
      type: 'checkbox',
      label: '"Tüm haberler" bağlantısını göster',
      defaultValue: false,
    },
    anchorField,
  ],
}
