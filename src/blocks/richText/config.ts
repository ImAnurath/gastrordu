import type { Block } from 'payload'
import { anchorField } from '../anchor'

export const RichTextBlock: Block = {
  slug: 'richText',
  imageURL: '/admin/blocks/richText.webp',
  imageAltText: 'Yazı önizlemesi',
  labels: { singular: 'Yazı', plural: 'Yazılar' },
  fields: [
    { name: 'content', type: 'richText', label: 'İçerik', required: true },
    {
      name: 'width',
      type: 'select',
      label: 'Genişlik',
      defaultValue: 'narrow',
      options: [
        { label: 'Dar (okumaya uygun)', value: 'narrow' },
        { label: 'Geniş', value: 'wide' },
      ],
    },
    anchorField,
  ],
}
