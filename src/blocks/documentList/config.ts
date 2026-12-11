import type { Block } from 'payload'
import { anchorField } from '../anchor'

export const DocumentListBlock: Block = {
  slug: 'documentList',
  imageURL: '/admin/blocks/documentList.webp',
  imageAltText: 'Belge listesi önizlemesi',
  labels: { singular: 'Belge listesi', plural: 'Belge listeleri' },
  fields: [
    { name: 'title', type: 'text', label: 'Başlık' },
    {
      name: 'documents',
      type: 'relationship',
      relationTo: 'documents',
      hasMany: true,
      label: 'Belgeler',
    },
    anchorField,
  ],
}
