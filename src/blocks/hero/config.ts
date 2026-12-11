import type { Block } from 'payload'
import { linkGroup } from '../../payload/fields/link'
import { anchorField } from '../anchor'

export const HeroBlock: Block = {
  slug: 'hero',
  imageURL: '/admin/blocks/hero.webp',
  imageAltText: 'Kahraman bölümü (Hero) önizlemesi',
  labels: { singular: 'Kahraman bölümü (Hero)', plural: 'Kahraman bölümleri (Hero)' },
  fields: [
    {
      name: 'variant',
      type: 'select',
      label: 'Görünüm',
      defaultValue: 'split',
      required: true,
      options: [
        { label: 'Yazı solda, görsel sağda', value: 'split' },
        { label: 'Tam genişlikte arka plan görseli', value: 'background' },
      ],
    },
    { name: 'eyebrow', type: 'text', label: 'Üst yazı', admin: { description: 'Başlığın üstündeki küçük büyük harfli yazı.' } },
    {
      name: 'title',
      type: 'textarea',
      label: 'Başlık',
      required: true,
      admin: { description: 'Yeni satıra geçmek için Enter tuşuna basın.' },
    },
    {
      name: 'scriptTitle',
      type: 'text',
      label: 'El yazısı başlık',
      admin: { description: 'İsteğe bağlı. Başlığın altında el yazısı yazı tipiyle görünür (örn. Festivali).' },
    },
    { name: 'text', type: 'textarea', label: 'Açıklama' },
    {
      name: 'media',
      type: 'upload',
      relationTo: 'media',
      label: 'Görsel veya video',
    },
    {
      name: 'badge',
      type: 'group',
      label: 'Yuvarlak tarih rozeti',
      admin: { description: 'İsteğe bağlı. Görselin köşesinde görünen yuvarlak rozet.' },
      fields: [
        { name: 'line1', type: 'text', label: '1. satır', admin: { description: 'Örn. 30–31' } },
        { name: 'line2', type: 'text', label: '2. satır', admin: { description: 'Örn. TEMMUZ' } },
        { name: 'line3', type: 'text', label: '3. satır', admin: { description: 'Örn. 2026' } },
      ],
    },
    {
      name: 'buttons',
      type: 'array',
      label: 'Düğmeler',
      labels: { singular: 'Düğme', plural: 'Düğmeler' },
      maxRows: 2,
      fields: [linkGroup('link', 'Düğme bağlantısı')],
    },
    anchorField,
  ],
}
