import type { Block } from 'payload'
import { linkGroup } from '../../payload/fields/link'
import { anchorField } from '../anchor'

export const CtaBlock: Block = {
  slug: 'cta',
  imageURL: '/admin/blocks/cta.webp',
  imageAltText: 'Çağrı bandı önizlemesi',
  labels: { singular: 'Çağrı bandı', plural: 'Çağrı bantları' },
  fields: [
    { name: 'title', type: 'text', label: 'Başlık', required: true },
    { name: 'text', type: 'textarea', label: 'Açıklama' },
    linkGroup('button', 'Düğme'),
    {
      name: 'background',
      type: 'select',
      label: 'Arka plan rengi',
      defaultValue: 'navy',
      options: [
        { label: 'Lacivert', value: 'navy' },
        { label: 'Mercan', value: 'coral' },
      ],
    },
    anchorField,
  ],
}
