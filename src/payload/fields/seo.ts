import type { Field } from 'payload'

export const seoGroup: Field = {
  name: 'seo',
  type: 'group',
  label: 'Arama motoru (SEO)',
  admin: { description: 'İsteğe bağlı. Google ve sosyal medyada görünen başlık, açıklama ve görsel.' },
  fields: [
    { name: 'title', type: 'text', label: 'Başlık' },
    { name: 'description', type: 'textarea', label: 'Açıklama' },
    { name: 'image', type: 'upload', relationTo: 'media', label: 'Paylaşım görseli' },
  ],
}
