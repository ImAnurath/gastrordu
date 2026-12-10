import type { CollectionConfig } from 'payload'
import { layoutBlocks } from '../../blocks'
import { seoGroup } from '../fields/seo'
import { RESERVED_SLUGS, slugField } from '../fields/slug'
import { updatedByField } from '../hooks/setUpdatedBy'
import { contentAccess, contentHooks, contentVersions } from './_shared'

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Sayfa', plural: 'Sayfalar' },
  admin: {
    group: 'İçerik',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', '_status', 'updatedAt'],
  },
  access: contentAccess,
  versions: contentVersions,
  hooks: contentHooks,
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
