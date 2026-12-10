import type { GlobalConfig } from 'payload'
import { isLoggedIn, publishedOrLoggedIn } from '../access'
import { linkGroup } from '../fields/link'
import { revalidateGlobal } from '../hooks/revalidate'
import { updatedByField } from '../hooks/setUpdatedBy'
import { validateUrl } from '../validation/url'

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Ayarları',
  admin: { group: 'Yönetim' },
  access: { read: publishedOrLoggedIn, update: isLoggedIn },
  versions: { drafts: true, max: 50 },
  hooks: {
    beforeChange: [
      ({ data, req }) => {
        if (req.user) data.updatedBy = req.user.id
        return data
      },
    ],
    afterChange: [revalidateGlobal().afterChange],
  },
  fields: [
    { name: 'siteName', type: 'text', label: 'Site adı', required: true, defaultValue: 'GastroOrdu' },
    { name: 'logo', type: 'upload', relationTo: 'media', label: 'Logo' },
    {
      name: 'menu',
      type: 'array',
      label: 'Menü',
      maxRows: 8,
      labels: { singular: 'Menü öğesi', plural: 'Menü öğeleri' },
      fields: [linkGroup('link')],
    },
    {
      name: 'footer',
      type: 'group',
      label: 'Alt bilgi',
      fields: [
        { name: 'about', type: 'textarea', label: 'Hakkında' },
        { name: 'quickLinks', type: 'array', label: 'Hızlı bağlantılar', fields: [linkGroup('link')] },
      ],
    },
    {
      name: 'contact',
      type: 'group',
      label: 'İletişim',
      fields: [
        { name: 'address', type: 'textarea', label: 'Adres' },
        { name: 'phone', type: 'text', label: 'Telefon' },
        { name: 'email', type: 'email', label: 'E-posta' },
        { name: 'web', type: 'text', label: 'Web sitesi', validate: validateUrl() },
      ],
    },
    {
      name: 'socials',
      type: 'array',
      label: 'Sosyal medya',
      fields: [
        {
          name: 'platform',
          type: 'select',
          label: 'Platform',
          required: true,
          options: [
            { label: 'Instagram', value: 'instagram' },
            { label: 'Facebook', value: 'facebook' },
            { label: 'X', value: 'x' },
            { label: 'YouTube', value: 'youtube' },
          ],
        },
        { name: 'url', type: 'text', label: 'Adres', required: true, validate: validateUrl() },
      ],
    },
    {
      name: 'sponsors',
      type: 'array',
      label: 'Sponsorlar',
      fields: [
        { name: 'tier', type: 'text', label: 'Kategori', admin: { description: 'Örn. "Ana Sponsor"' } },
        { name: 'names', type: 'text', hasMany: true, label: 'İsimler' },
        { name: 'logos', type: 'upload', relationTo: 'media', hasMany: true, label: 'Logolar' },
      ],
    },
    updatedByField,
  ],
}
