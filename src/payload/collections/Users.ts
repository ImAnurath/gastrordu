import { APIError, type CollectionConfig, type TextFieldSingleValidation } from 'payload'
import { isSuperAdmin, isSuperAdminField, isSuperAdminOrSelf } from '../access'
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
  access: {
    // Anonymous create is allowed only while no user exists (create-first-user screen).
    create: async ({ req }) => {
      if (req.user) return req.user.role === 'super-admin'
      const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true, req })
      return totalDocs === 0
    },
    delete: isSuperAdmin,
    read: isSuperAdminOrSelf,
    update: isSuperAdminOrSelf,
  },
  hooks: {
    beforeChange: [
      // The very first user must be a super admin, whatever was submitted.
      async ({ data, operation, req }) => {
        if (operation !== 'create') return data
        const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true, req })
        if (totalDocs === 0) data.role = 'super-admin'
        return data
      },
    ],
    beforeDelete: [
      // Never leave the system without a super admin. Skipped for system
      // operations without a user (seeding / maintenance scripts).
      async ({ id, req }) => {
        if (!req.user) return
        const doc = await req.payload.findByID({ collection: 'users', id, depth: 0, overrideAccess: true, req })
        if (doc.role !== 'super-admin') return
        const { totalDocs } = await req.payload.count({
          collection: 'users',
          where: { role: { equals: 'super-admin' }, id: { not_equals: id } },
          overrideAccess: true,
          req,
        })
        if (totalDocs === 0) {
          throw new APIError('Son Süper Yönetici silinemez.', 400, undefined, true)
        }
      },
    ],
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
      access: { create: isSuperAdminField, update: isSuperAdminField },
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
