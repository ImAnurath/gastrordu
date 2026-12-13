import type { CollectionConfig, TextFieldSingleValidation } from 'payload'
import { isLoggedIn } from '../access'
import { generateBlur } from '../hooks/blur'
import { checkUploadType } from '../hooks/checkUploadType'
import { revalidateCollection } from '../hooks/revalidate'
import { setUpdatedBy, updatedByField } from '../hooks/setUpdatedBy'
import { enforceFileSize, IMAGE_MIME, uploadDir, VIDEO_MIME } from '../validation/uploads'

const revalidate = revalidateCollection('media')

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Medya', plural: 'Medya Dosyaları' },
  admin: { group: 'Medya',
    description: 'Görseller ve videolar. Her görsele kısa bir açıklama (alt metin) yazın. Fotoğrafın hangi bölümünün görünür kalacağını "Görüntüyü Düzenle" içindeki odak noktasıyla seçebilirsiniz.', useAsTitle: 'filename', defaultColumns: ['filename', 'alt', 'category', 'updatedAt'] },
  access: {
    read: () => true,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  upload: {
    staticDir: uploadDir('media'),
    mimeTypes: [...IMAGE_MIME, ...VIDEO_MIME],
    imageSizes: [
      { name: 'thumbnail', width: 400, formatOptions: { format: 'webp' } },
      { name: 'card', width: 800, formatOptions: { format: 'webp' } },
      // Smaller photos get a WebP at their own size, so a heavy PNG is never sent to visitors as it is.
      { name: 'hero', width: 1920, withoutEnlargement: true, formatOptions: { format: 'webp' } },
    ],
    adminThumbnail: 'thumbnail',
  },
  hooks: {
    beforeOperation: [checkUploadType([...IMAGE_MIME, ...VIDEO_MIME])],
    beforeValidate: [enforceFileSize],
    beforeChange: [setUpdatedBy, generateBlur],
    afterChange: [revalidate.afterChange],
    afterDelete: [revalidate.afterDelete],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      label: 'Alternatif metin',
      admin: { description: 'Görseli görmeyenler için kısa açıklama. Fotoğraflar için zorunludur.' },
      validate: ((value: string | null | undefined, { siblingData }: { siblingData: unknown }) => {
        const mime = (siblingData as { mimeType?: string })?.mimeType
        if (mime?.startsWith('image/') && !value) return 'Görseller için alternatif metin zorunludur.'
        return true
      }) as TextFieldSingleValidation,
    },
    { name: 'caption', type: 'text', label: 'Açıklama' },
    {
      name: 'category',
      type: 'select',
      label: 'Kategori',
      defaultValue: 'other',
      options: [
        { label: 'Lezzetler', value: 'food' },
        { label: 'Manzara', value: 'scenic' },
        { label: 'Afişler', value: 'poster' },
        { label: 'Etkinlik', value: 'event' },
        { label: 'Diğer', value: 'other' },
      ],
    },
    {
      name: 'blurDataURL',
      type: 'text',
      admin: { hidden: true },
      access: { update: () => false },
    },
    updatedByField,
  ],
}
