import type { CollectionConfig } from 'payload'
import { updatedByField } from '../hooks/setUpdatedBy'
import { contentAccess, contentHooks, contentVersions } from './_shared'
import { GI_GROUPS as GROUPS } from '../../lib/gi'

export const GiProducts: CollectionConfig = {
  slug: 'gi-products',
  labels: { singular: 'Coğrafi İşaret Ürünü', plural: 'Coğrafi İşaretli Ürünler' },
  admin: {
    group: 'İçerik',
    description: 'Coğrafi işaretli ürünler. Sıra numarası küçük olan önce gösterilir.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'group', 'type', 'status', 'order'],
  },
  access: contentAccess,
  versions: contentVersions,
  hooks: contentHooks('gi-products'),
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
      // Without this the DB enum is `enum_gi_products_status`, which collides with the drafts `_status` enum.
      enumName: 'enum_gi_products_registration_status',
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
