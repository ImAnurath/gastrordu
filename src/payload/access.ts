import type { Access, FieldAccess } from 'payload'

type MaybeRole = { role?: string | null } | null | undefined

const hasRole = (user: MaybeRole): boolean => user?.role === 'super-admin'

export const isSuperAdmin: Access = ({ req: { user } }) => hasRole(user)

export const isLoggedIn: Access = ({ req: { user } }) => Boolean(user)

export const publishedOrLoggedIn: Access = ({ req: { user } }) => {
  if (user) return true
  return { _status: { equals: 'published' } }
}

export const isSuperAdminField: FieldAccess = ({ req: { user } }) => hasRole(user)

export const isSuperAdminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (hasRole(user)) return true
  return { id: { equals: user.id } }
}
