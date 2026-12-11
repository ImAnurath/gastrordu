import type { Block, TextFieldSingleValidation } from 'payload'
import { toEmbedUrl } from '../../lib/video'
import { VIDEO_MIME } from '../../payload/validation/uploads'
import { anchorField } from '../anchor'

export const VideoBlock: Block = {
  slug: 'video',
  imageURL: '/admin/blocks/video.webp',
  imageAltText: 'Video önizlemesi',
  labels: { singular: 'Video', plural: 'Videolar' },
  fields: [
    { name: 'title', type: 'text', label: 'Başlık' },
    {
      name: 'source',
      type: 'select',
      label: 'Video kaynağı',
      defaultValue: 'link',
      options: [
        { label: 'YouTube / Vimeo bağlantısı', value: 'link' },
        { label: 'Yüklediğim video dosyası', value: 'upload' },
      ],
    },
    {
      name: 'file',
      type: 'upload',
      relationTo: 'media',
      label: 'Video dosyası',
      filterOptions: { mimeType: { in: [...VIDEO_MIME] } },
      admin: { condition: (_, sibling) => sibling?.source === 'upload' },
    },
    {
      name: 'url',
      type: 'text',
      label: 'Video bağlantısı',
      admin: {
        description: 'YouTube veya Vimeo video adresini yapıştırın.',
        condition: (_, sibling) => sibling?.source !== 'upload',
      },
      validate: ((value: string | null | undefined, { siblingData }: { siblingData?: unknown }) => {
        const source = (siblingData as { source?: string } | undefined)?.source
        if (source === 'upload') return true
        if (!value) return 'Video bağlantısı zorunludur.'
        return toEmbedUrl(value) ? true : 'Yalnızca YouTube veya Vimeo bağlantıları desteklenir.'
      }) as TextFieldSingleValidation,
    },
    {
      name: 'poster',
      type: 'upload',
      relationTo: 'media',
      label: 'Kapak görseli',
      admin: { description: 'Yüklenen videolarda oynatmadan önce görünen görsel.' },
    },
    anchorField,
  ],
}
