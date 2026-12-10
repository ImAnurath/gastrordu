import type { CollectionBeforeChangeHook, Field } from 'payload'

export const setUpdatedBy: CollectionBeforeChangeHook = ({ data, req }) => {
  if (req.user) data.updatedBy = req.user.id
  return data
}

export const updatedByField: Field = {
  name: 'updatedBy',
  type: 'relationship',
  relationTo: 'users',
  label: 'Son düzenleyen',
  admin: { readOnly: true, position: 'sidebar' },
}
