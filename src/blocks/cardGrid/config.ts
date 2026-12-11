import type { Block } from 'payload'
import { linkGroup } from '../../payload/fields/link'
import { anchorField } from '../anchor'

export const CardGridBlock: Block = {
  slug: 'cardGrid',
  imageURL: '/admin/blocks/cardGrid.webp',
  imageAltText: 'Kart ızgarası önizlemesi',
  labels: { singular: 'Kart ızgarası', plural: 'Kart ızgaraları' },
  fields: [
    { name: 'eyebrow', type: 'text', label: 'Üst yazı' },
    { name: 'title', type: 'text', label: 'Başlık' },
    { name: 'intro', type: 'textarea', label: 'Giriş yazısı' },
    {
      name: 'style',
      type: 'select',
      label: 'Kart stili',
      defaultValue: 'numbered',
      options: [
        { label: 'Numaralı kartlar (01, 02, ...)', value: 'numbered' },
        { label: 'Görselli kartlar', value: 'image' },
      ],
    },
    {
      name: 'cards',
      type: 'array',
      label: 'Kartlar',
      labels: { singular: 'Kart', plural: 'Kartlar' },
      fields: [
        { name: 'title', type: 'text', label: 'Başlık', required: true },
        { name: 'text', type: 'textarea', label: 'Açıklama' },
        {
          name: 'image',
          type: 'upload',
          relationTo: 'media',
          label: 'Görsel',
          admin: { description: 'Yalnızca "Görselli kartlar" stilinde kullanılır.' },
        },
        {
          name: 'tag',
          type: 'text',
          label: 'Etiket',
          admin: { description: 'Görselin köşesinde görünen kısa etiket (görselli kartlar).' },
        },
        linkGroup('link', 'Bağlantı (isteğe bağlı)'),
      ],
    },
    linkGroup('footerLink', 'Alt bağlantı (isteğe bağlı)'),
    anchorField,
  ],
}
