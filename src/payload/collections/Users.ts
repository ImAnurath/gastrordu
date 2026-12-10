import type { CollectionConfig, TextFieldSingleValidation } from 'payload'
import { validatePassword } from '../validation/password'

// Payload runs a `password` field override's `validate` on create, update
// (incl. "change password") and reset-password. Empty/absent means "password
// not being changed" (e.g. an update of other fields); the required check on
// create is Payload's own.
const passwordPolicy: TextFieldSingleValidation = (value) =>
  value === undefined || value === null || value === '' ? true : validatePassword(value)

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Kullanıcı', plural: 'Kullanıcılar' },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role'],
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      label: 'Ad Soyad',
      required: true,
    },
    {
      name: 'role',
      type: 'select',
      label: 'Rol',
      required: true,
      defaultValue: 'editor',
      options: [
        { label: 'Süper Yönetici', value: 'super-admin' },
        { label: 'Editör', value: 'editor' },
      ],
      admin: {
        description: 'Süper Yönetici kullanıcıları ve tüm içeriği yönetir; Editör içerik düzenler.',
      },
    },
    {
      // Override of the built-in auth password field (see Payload docs,
      // Authentication > Access Control). Virtual: never stored in the DB;
      // hidden: avoids a duplicate input in the admin panel.
      name: 'password',
      type: 'text',
      label: 'Şifre',
      hidden: true,
      virtual: true,
      validate: passwordPolicy,
    },
  ],
}
