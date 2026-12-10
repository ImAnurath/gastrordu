import { APIError, type CollectionConfig, type PayloadRequest, type TextFieldSingleValidation } from 'payload'
import { isLoggedIn, isSuperAdmin, isSuperAdminField, isSuperAdminOrSelf } from '../access'
import { validatePassword } from '../validation/password'

// Payload runs a `password` field override's `validate` on create, update
// (incl. "change password") and reset-password. Empty/absent means "password
// not being changed" (e.g. an update of other fields); the required check on
// create is Payload's own.
const passwordPolicy: TextFieldSingleValidation = (value) =>
  value === undefined || value === null || value === '' ? true : validatePassword(value)

const hasOtherSuperAdmin = async (req: PayloadRequest, id: number | string) => {
  const { totalDocs } = await req.payload.count({
    collection: 'users',
    where: { role: { equals: 'super-admin' }, id: { not_equals: id } },
    overrideAccess: true,
    req,
  })
  return totalDocs > 0
}

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Kullanıcı', plural: 'Kullanıcılar' },
  admin: {
    group: 'Yönetim',
    description: 'Yönetim paneli kullanıcıları. Yeni hesabı yalnızca Süper Yönetici açabilir.',
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'role'],
  },
  access: {
    // Anonymous create is allowed only while no user exists (create-first-user screen).
    // Accepted risk: the zero-count check here and in the beforeChange hook is not
    // atomic, so two concurrent anonymous POSTs on a brand-new empty install could
    // both become super-admin. The developer bootstraps right after deploy; no locking.
    create: async ({ req }) => {
      if (req.user) return req.user.role === 'super-admin'
      const { totalDocs } = await req.payload.count({ collection: 'users', overrideAccess: true, req })
      return totalDocs === 0
    },
    delete: isSuperAdmin,
    // All logged-in users may read users so "Son düzenleyen" resolves for colleagues.
    read: isLoggedIn,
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
      // Demoting a super admin must leave at least one other super admin.
      async ({ data, operation, originalDoc, req }) => {
        if (operation !== 'update' || req.context?.allowLastSuperAdminDelete === true) return data
        if (originalDoc?.role !== 'super-admin' || !data.role || data.role === 'super-admin') return data
        if (!(await hasOtherSuperAdmin(req, originalDoc.id))) {
          throw new APIError('Son Süper Yönetici düşürülemez.', 400, undefined, true)
        }
        return data
      },
    ],
    beforeDelete: [
      // Never leave the system without a super admin. Bypass only with the
      // explicit opt-in req.context.allowLastSuperAdminDelete === true.
      async ({ id, req }) => {
        if (req.context?.allowLastSuperAdminDelete === true) return
        const doc = await req.payload.findByID({ collection: 'users', id, depth: 0, overrideAccess: true, req })
        if (doc.role !== 'super-admin') return
        if (!(await hasOtherSuperAdmin(req, id))) {
          throw new APIError('Son Süper Yönetici silinemez.', 400, undefined, true)
        }
      },
    ],
  },
  auth: {
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
    cookies: { secure: process.env.NODE_ENV === 'production', sameSite: 'Lax' },
  },
  fields: [
    {
      // Override of the built-in auth email field: colleagues may see names
      // (for "Son düzenleyen") but not each other's email addresses.
      name: 'email',
      type: 'email',
      label: 'E-posta',
      required: true,
      unique: true,
      access: {
        read: ({ req: { user }, id }) =>
          Boolean(user) && (user?.role === 'super-admin' || user?.id === id),
      },
    },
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
