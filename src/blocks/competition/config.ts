import type { Block } from 'payload'
import { validateUrl } from '../../payload/validation/url'
import { anchorField } from '../anchor'

export const CompetitionBlock: Block = {
  slug: 'competition',
  imageURL: '/admin/blocks/competition.webp',
  imageAltText: 'Yarışma önizlemesi',
  labels: { singular: 'Yarışma', plural: 'Yarışmalar' },
  fields: [
    { name: 'title', type: 'text', label: 'Yarışma adı', required: true },
    { name: 'motto', type: 'text', label: 'Slogan' },
    { name: 'dateLabel', type: 'text', label: 'Tarih', admin: { description: 'Örn. 31 Temmuz 2026 Cuma' } },
    { name: 'time', type: 'text', label: 'Saat', admin: { description: 'Örn. 11.00' } },
    { name: 'venue', type: 'text', label: 'Yer' },
    {
      name: 'resultsLabel',
      type: 'text',
      label: 'Sonuç açıklama bilgisi',
      admin: { description: 'Örn. Sonuçlar aynı gün açıklanır' },
    },
    {
      name: 'poster',
      type: 'upload',
      relationTo: 'media',
      label: 'Afiş',
      admin: { description: 'Tıklanınca büyüyen afiş görseli.' },
    },
    {
      name: 'application',
      type: 'group',
      label: 'Başvuru bilgileri',
      fields: [
        { name: 'dateLabel', type: 'text', label: 'Başvuru tarihleri', admin: { description: 'Örn. 13–24 Temmuz 2026' } },
        {
          name: 'deadlineLabel',
          type: 'text',
          label: 'Son başvuru yazısı',
          admin: { description: 'Başlıkta "Başvurular …" diye devam eder. Örn. 24 Temmuz\'a kadar' },
        },
        {
          name: 'deadline',
          type: 'date',
          label: 'Son başvuru tarihi ve saati',
          admin: {
            date: { pickerAppearance: 'dayAndTime', displayFormat: 'd MMM yyyy HH:mm' },
            description:
              'Bu saatten sonra başlık otomatik olarak "Başvurular sona erdi" olur. Saat İstanbul saatine göre girilir.',
          },
          timezone: {
            defaultTimezone: 'Europe/Istanbul',
            supportedTimezones: [{ label: 'İstanbul', value: 'Europe/Istanbul' }],
          },
        },
        { name: 'place', type: 'text', label: 'Başvuru yeri' },
        { name: 'phone', type: 'text', label: 'Telefon' },
        {
          name: 'officialSource',
          type: 'text',
          label: 'Resmî kaynak bağlantısı',
          validate: validateUrl(),
          admin: { description: 'https:// ile başlayan tam adres.' },
        },
        { name: 'note', type: 'textarea', label: 'Not' },
      ],
    },
    {
      name: 'categories',
      type: 'array',
      label: 'Kategoriler',
      labels: { singular: 'Kategori', plural: 'Kategoriler' },
      fields: [{ name: 'text', type: 'text', label: 'Kategori adı', required: true }],
    },
    {
      name: 'prizes',
      type: 'array',
      label: 'Ödüller',
      labels: { singular: 'Ödül', plural: 'Ödüller' },
      admin: { description: 'Sırayla 1., 2., 3. madalya simgesiyle gösterilir.' },
      fields: [
        { name: 'rank', type: 'text', label: 'Derece', required: true, admin: { description: 'Örn. Birinci' } },
        { name: 'prize', type: 'text', label: 'Ödül', required: true, admin: { description: 'Örn. 15.000 ₺' } },
      ],
    },
    {
      name: 'rules',
      type: 'array',
      label: 'Katılım kuralları',
      labels: { singular: 'Kural', plural: 'Kurallar' },
      fields: [{ name: 'text', type: 'text', label: 'Kural', required: true }],
    },
    {
      name: 'downloads',
      type: 'relationship',
      relationTo: 'documents',
      hasMany: true,
      label: 'İndirilebilir belgeler',
      admin: { description: 'Şartname, başvuru formu vb.' },
    },
    anchorField,
  ],
}
