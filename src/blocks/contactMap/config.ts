import type { Block } from 'payload'
import { extractMapEmbedUrl, validateMapEmbedUrl } from '../../lib/map'
import { anchorField } from '../anchor'

export const ContactMapBlock: Block = {
  slug: 'contactMap',
  imageURL: '/admin/blocks/contactMap.webp',
  imageAltText: 'İletişim ve harita önizlemesi',
  labels: { singular: 'İletişim ve harita', plural: 'İletişim ve haritalar' },
  fields: [
    { name: 'title', type: 'text', label: 'Başlık' },
    {
      name: 'showContact',
      type: 'checkbox',
      label: 'İletişim bilgilerini göster',
      defaultValue: true,
      admin: { description: 'Bilgiler "Site ayarları > İletişim" bölümünden alınır.' },
    },
    {
      name: 'mapEmbedUrl',
      type: 'text',
      label: 'Google Haritalar adresi',
      admin: {
        description:
          "Google Haritalar'da yeri açın, Paylaş > Harita yerleştir yolunu izleyin ve bağlantıyı (ya da kodun tamamını) buraya yapıştırın. Boş bırakırsanız harita gösterilmez.",
      },
      hooks: { beforeValidate: [({ value }) => extractMapEmbedUrl(value)] },
      validate: validateMapEmbedUrl as never,
    },
    anchorField,
  ],
}
