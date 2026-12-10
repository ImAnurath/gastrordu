import type { TextField } from 'payload'
import { validateSlug } from '../payload/fields/slug'

/** Optional in-page anchor (`/sayfa#program`); shared by every block. */
export const anchorField: TextField = {
  name: 'anchor',
  type: 'text',
  label: 'Bağlantı adı (#)',
  admin: {
    description:
      'İsteğe bağlı. Bu bölüme doğrudan bağlantı vermek için kısa bir ad yazın (örn. program). Yalnızca küçük harf (a-z), rakam ve tire.',
  },
  validate: (value: string | null | undefined) => (value ? validateSlug(value, []) : true),
}
