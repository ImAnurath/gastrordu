import type { Block } from 'payload'
import { anchorField } from '../anchor'

export const ProgramBlock: Block = {
  slug: 'program',
  imageURL: '/admin/blocks/program.webp',
  imageAltText: 'Etkinlik programı önizlemesi',
  labels: { singular: 'Etkinlik programı', plural: 'Etkinlik programları' },
  fields: [
    { name: 'title', type: 'text', label: 'Başlık' },
    {
      name: 'event',
      type: 'relationship',
      relationTo: 'events',
      label: 'Etkinlik',
      admin: {
        description:
          'Programı gösterilecek etkinlik. Etkinlik sayfasında boş bırakırsanız o etkinliğin programı gösterilir; diğer sayfalarda boş bırakırsanız hiçbir şey gösterilmez.',
      },
    },
    anchorField,
  ],
}
