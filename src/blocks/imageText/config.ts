import type { Block } from 'payload'
import { linkGroup } from '../../payload/fields/link'
import { anchorField } from '../anchor'

export const ImageTextBlock: Block = {
  slug: 'imageText',
  imageURL: '/admin/blocks/imageText.webp',
  imageAltText: 'Görsel + yazı önizlemesi',
  labels: { singular: 'Görsel + yazı', plural: 'Görsel + yazı bölümleri' },
  fields: [
    { name: 'eyebrow', type: 'text', label: 'Üst yazı' },
    { name: 'title', type: 'text', label: 'Başlık' },
    { name: 'content', type: 'richText', label: 'İçerik' },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Görsel' },
    {
      name: 'imagePosition',
      type: 'select',
      label: 'Görsel konumu',
      defaultValue: 'right',
      options: [
        { label: 'Solda', value: 'left' },
        { label: 'Sağda', value: 'right' },
      ],
    },
    linkGroup('link', 'Bağlantı (isteğe bağlı)'),
    {
      name: 'background',
      type: 'select',
      label: 'Arka plan rengi',
      defaultValue: 'cream',
      options: [
        { label: 'Krem', value: 'cream' },
        { label: 'Kum', value: 'sand' },
      ],
    },
    anchorField,
  ],
}
