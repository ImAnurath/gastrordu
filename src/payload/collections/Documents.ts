import type { CollectionConfig } from 'payload'
import { isLoggedIn } from '../access'
import { setUpdatedBy, updatedByField } from '../hooks/setUpdatedBy'
import { DOC_MIME, enforceFileSize } from '../validation/uploads'

export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Belge', plural: 'Belgeler' },
  admin: { group: 'Medya', useAsTitle: 'title', defaultColumns: ['title', 'filename', 'updatedAt'] },
  access: {
    read: () => true,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  upload: {
    staticDir: '.uploads/documents',
    mimeTypes: [...DOC_MIME],
  },
  hooks: {
    beforeValidate: [enforceFileSize],
    beforeChange: [setUpdatedBy],
  },
  fields: [{ name: 'title', type: 'text', label: 'Başlık', required: true }, updatedByField],
}
