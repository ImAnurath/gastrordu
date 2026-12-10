import type { Block } from 'payload'
import { anchorField } from '../anchor'

export const GiProductsBlock: Block = {
  slug: 'giProducts',
  labels: { singular: 'Coğrafi işaretli ürünler', plural: 'Coğrafi işaretli ürün listeleri' },
  fields: [
    { name: 'title', type: 'text', label: 'Başlık' },
    {
      name: 'intro',
      type: 'textarea',
      label: 'Giriş yazısı',
      admin: { description: 'Ürünler "Coğrafi İşaretli Ürünler" kaydından gruplanarak otomatik listelenir.' },
    },
    anchorField,
  ],
}
