import type { CollectionConfig } from 'payload'
import { updatedByField } from '../hooks/setUpdatedBy'
import { contentAccess, contentHooks, contentVersions } from './_shared'

const GROUPS = ['Yöresel Yemekler', 'Hamur İşleri & Tatlılar', 'Ürünler & Turşular', 'El Sanatları']

export const GiProducts: CollectionConfig = {
  slug: 'gi-products',
  labels: { singular: 'Coğrafi İşaret Ürünü', plural: 'Coğrafi İşaretli Ürünler' },
  admin: {
    group: 'İçerik',
    useAsTitle: 'name',
    defaultColumns: ['name', 'group', 'type', 'status', 'order'],
  },
  access: contentAccess,
  versions: contentVersions,
  hooks: contentHooks,
  fields: [
    { name: 'name', type: 'text', label: 'Ürün adı', required: true },
    { name: 'tescilNo', type: 'number', label: 'Tescil no', admin: { description: 'İsteğe bağlı.' } },
    {
      name: 'type',
      type: 'select',
      label: 'Tür',
      required: true,
      options: [
        { label: 'Menşe Adı', value: 'Menşe Adı' },
        { label: 'Mahreç İşareti', value: 'Mahreç İşareti' },
      ],
    },
    {
      name: 'status',
      type: 'select',
      label: 'Durum',
      required: true,
      options: [
        { label: 'Tescilli', value: 'Tescilli' },
        { label: 'Başvuru', value: 'Başvuru' },
      ],
    },
    {
      name: 'group',
      type: 'select',
      label: 'Grup',
      required: true,
      options: GROUPS.map((v) => ({ label: v, value: v })),
    },
    {
      name: 'order',
      type: 'number',
      label: 'Sıra',
      defaultValue: 0,
      admin: { description: 'Küçük sayı önce gösterilir.' },
    },
    updatedByField,
  ],
}
