import type { CollectionConfig } from 'payload'
import { layoutBlocks } from '../../blocks'
import { seoGroup } from '../fields/seo'
import { RESERVED_SLUGS, slugField } from '../fields/slug'
import { updatedByField } from '../hooks/setUpdatedBy'
import { previewUrl } from '../../lib/preview'
import { contentAccess, contentHooks, contentVersions } from './_shared'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Sayfa', plural: 'Sayfalar' },
  admin: {
    group: 'İçerik',
    description: 'Sitedeki sayfalar. Ana sayfa için "home" adresli sayfayı düzenleyin; değişiklikler Yayınla ile görünür olur.',
    components: { edit: { beforeDocumentControls: ['/payload/components/QrButton#QrButton'] } },
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
    preview: (doc) => previewUrl('pages', doc?.slug as string | undefined),
  },
  access: contentAccess,
  versions: contentVersions,
  hooks: contentHooks('pages'),
  fields: [
    { name: 'title', type: 'text', label: 'Başlık', required: true },
    // `home` is the slug of the home document, so it is allowed here.
    slugField({ reserved: RESERVED_SLUGS.filter((s) => s !== 'home') }),
    { name: 'subtitle', type: 'text', label: 'Alt başlık' },
    { name: 'headerImage', type: 'upload', relationTo: 'media', label: 'Üst görsel' },
    { name: 'layout', type: 'blocks', label: 'Sayfa bölümleri', labels: { singular: 'Bölüm', plural: 'Bölümler' }, blocks: layoutBlocks },
    seoGroup,
    updatedByField,
  ],
}
