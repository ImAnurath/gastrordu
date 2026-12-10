import type { CollectionConfig } from 'payload'
import { isLoggedIn } from '../access'
import { checkUploadType } from '../hooks/checkUploadType'
import { revalidateCollection } from '../hooks/revalidate'
import { setUpdatedBy, updatedByField } from '../hooks/setUpdatedBy'
import { DOC_MIME, enforceFileSize, uploadDir } from '../validation/uploads'

const revalidate = revalidateCollection('documents')

export const Documents: CollectionConfig = {
  slug: 'documents',
  labels: { singular: 'Belge', plural: 'Belgeler' },
  admin: { group: 'Medya',
    description: 'İndirilebilir PDF ve belgeler (şartname, başvuru formu vb.).', useAsTitle: 'title', defaultColumns: ['title', 'filename', 'updatedAt'] },
  access: {
    read: () => true,
    create: isLoggedIn,
    update: isLoggedIn,
    delete: isLoggedIn,
  },
  upload: {
    staticDir: uploadDir('documents'),
    mimeTypes: [...DOC_MIME],
  },
  hooks: {
    beforeOperation: [checkUploadType(DOC_MIME)],
    beforeValidate: [enforceFileSize],
    beforeChange: [setUpdatedBy],
    afterChange: [revalidate.afterChange],
    afterDelete: [revalidate.afterDelete],
  },
  fields: [{ name: 'title', type: 'text', label: 'Başlık', required: true }, updatedByField],
}
