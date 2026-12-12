import type { CollectionConfig } from 'payload'
import { linkGroup } from '../fields/link'
import { seoGroup } from '../fields/seo'
import { slugField } from '../fields/slug'
import { updatedByField } from '../hooks/setUpdatedBy'
import { previewUrl } from '../../lib/preview'
import { contentAccess, contentHooks, contentVersions } from './_shared'

export const News: CollectionConfig = {
  slug: 'news',
  labels: { singular: 'Haber', plural: 'Haberler' },
  admin: {
    group: 'İçerik',
    description: 'Haberler sayfasında ve ana sayfadaki haber listesinde görünen yazılar.',
    components: { edit: { beforeDocumentControls: ['/payload/components/QrButton#QrButton'] } },
    useAsTitle: 'title',
    defaultColumns: ['title', 'date', '_status'],
    preview: (doc) => previewUrl('news', doc?.slug as string | undefined),
  },
  access: contentAccess,
  versions: contentVersions,
  hooks: contentHooks('news'),
  fields: [
    { name: 'title', type: 'text', label: 'Başlık', required: true },
    slugField(),
    {
      name: 'date',
      type: 'date',
      label: 'Yayın tarihi',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { date: { pickerAppearance: 'dayOnly', displayFormat: 'd MMM yyyy' } },
    },
    { name: 'summary', type: 'textarea', label: 'Kısa özet' },
    { name: 'coverImage', type: 'upload', relationTo: 'media', label: 'Kapak görseli' },
    { name: 'body', type: 'richText', label: 'İçerik' },
    linkGroup('cta', 'Buton bağlantısı'),
    {
      name: 'attachment',
      type: 'upload',
      relationTo: 'documents',
      label: 'Ek dosya',
      admin: { description: 'İsteğe bağlı PDF veya belge.' },
    },
    { name: 'relatedEvent', type: 'relationship', relationTo: 'events', label: 'İlgili etkinlik' },
    seoGroup,
    updatedByField,
  ],
}
