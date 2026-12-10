// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

let payload: Payload
const FORBIDDEN = { name: 'Forbidden' }
const PW = 'Gastro2026Ordu'

const make = (email: string, role: 'super-admin' | 'editor') =>
  payload.create({ collection: 'users', data: { email, password: PW, name: email, role } })

describe('users access control', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })
  beforeEach(async () => {
    await payload.delete({ collection: 'users', where: { id: { exists: true } },
      context: { allowLastSuperAdminDelete: true },
    })
  })
  afterAll(async () => {
    await payload?.destroy()
  })

  it('forces the first user to super-admin (first-user flow, no req.user)', async () => {
    const doc = await make('first@example.com', 'editor')
    expect(doc.role).toBe('super-admin')
  })

  it('allows anonymous create only while zero users exist', async () => {
    const data = { email: 'first@example.com', password: PW, name: 'f', role: 'editor' as const }
    const first = await payload.create({ collection: 'users', data, overrideAccess: false })
    expect(first.role).toBe('super-admin')
    await expect(
      payload.create({
        collection: 'users',
        data: { ...data, email: 'second@example.com' },
        overrideAccess: false,
      }),
    ).rejects.toMatchObject(FORBIDDEN)
  })

  it('does not force super-admin once users exist', async () => {
    await make('first@example.com', 'super-admin')
    const doc = await make('second@example.com', 'editor')
    expect(doc.role).toBe('editor')
  })

  it('editor cannot create a user', async () => {
    await make('admin@example.com', 'super-admin')
    const editor = await make('ed@example.com', 'editor')
    await expect(
      payload.create({
        collection: 'users',
        data: { email: 'x@example.com', password: PW, name: 'x', role: 'editor' },
        user: { ...editor, collection: 'users' },
        overrideAccess: false,
      }),
    ).rejects.toMatchObject(FORBIDDEN)
  })

  it('editor can update own name but not own role', async () => {
    await make('admin@example.com', 'super-admin')
    const editor = await make('ed@example.com', 'editor')
    const user = { ...editor, collection: 'users' as const }
    const renamed = await payload.update({
      collection: 'users',
      id: editor.id,
      data: { name: 'Yeni Ad' },
      user,
      overrideAccess: false,
    })
    expect(renamed.name).toBe('Yeni Ad')
    const after = await payload.update({
      collection: 'users',
      id: editor.id,
      data: { role: 'super-admin' },
      user,
      overrideAccess: false,
    })
    expect(after.role).toBe('editor')
    const stored = await payload.findByID({ collection: 'users', id: editor.id })
    expect(stored.role).toBe('editor')
  })

  it('editor cannot update or delete another user', async () => {
    const admin = await make('admin@example.com', 'super-admin')
    const editor = await make('ed@example.com', 'editor')
    const user = { ...editor, collection: 'users' as const }
    await expect(
      payload.update({ collection: 'users', id: admin.id, data: { name: 'Hack' }, user, overrideAccess: false }),
    ).rejects.toMatchObject(FORBIDDEN)
    await expect(
      payload.delete({ collection: 'users', id: admin.id, user, overrideAccess: false }),
    ).rejects.toMatchObject(FORBIDDEN)
  })

  it('super admin can create an editor', async () => {
    const admin = await make('admin@example.com', 'super-admin')
    const doc = await payload.create({
      collection: 'users',
      data: { email: 'new@example.com', password: PW, name: 'n', role: 'editor' },
      user: { ...admin, collection: 'users' },
      overrideAccess: false,
    })
    expect(doc.role).toBe('editor')
  })

  it('anonymous cannot find users', async () => {
    await make('admin@example.com', 'super-admin')
    await expect(
      payload.find({ collection: 'users', user: undefined, overrideAccess: false }),
    ).rejects.toMatchObject(FORBIDDEN)
  })

  it('cannot delete the last super admin', async () => {
    const admin = await make('admin@example.com', 'super-admin')
    await expect(
      payload.delete({
        collection: 'users',
        id: admin.id,
        user: { ...admin, collection: 'users' },
        overrideAccess: false,
      }),
    ).rejects.toThrow(/son süper yönetici/i)
  })

  it('Local API delete of the last super admin without user or flag is rejected', async () => {
    const admin = await make('admin@example.com', 'super-admin')
    await expect(payload.delete({ collection: 'users', id: admin.id })).rejects.toThrow(/son süper yönetici/i)
  })

  it('sole super admin cannot demote self', async () => {
    const admin = await make('admin@example.com', 'super-admin')
    await expect(
      payload.update({
        collection: 'users',
        id: admin.id,
        data: { role: 'editor' },
        user: { ...admin, collection: 'users' },
        overrideAccess: false,
      }),
    ).rejects.toThrow(/son süper yönetici/i)
    const stored = await payload.findByID({ collection: 'users', id: admin.id })
    expect(stored.role).toBe('super-admin')
  })

  it('super admin can demote self when another super admin remains', async () => {
    const a = await make('a@example.com', 'super-admin')
    await make('b@example.com', 'super-admin')
    const updated = await payload.update({
      collection: 'users',
      id: a.id,
      data: { role: 'editor' },
      user: { ...a, collection: 'users' },
      overrideAccess: false,
    })
    expect(updated.role).toBe('editor')
  })

  it('editor can find users and sees colleagues names', async () => {
    const admin = await make('admin@example.com', 'super-admin')
    const editor = await make('ed@example.com', 'editor')
    const res = await payload.find({
      collection: 'users',
      user: { ...editor, collection: 'users' },
      overrideAccess: false,
    })
    expect(res.docs.map((d) => d.name)).toContain(admin.name)
  })

  it('editor sees colleagues name but not email; own email visible', async () => {
    const admin = await make('admin@example.com', 'super-admin')
    const editor = await make('ed@example.com', 'editor')
    const res = await payload.find({
      collection: 'users',
      user: { ...editor, collection: 'users' },
      overrideAccess: false,
    })
    const adminDoc = res.docs.find((d) => d.id === admin.id)
    const ownDoc = res.docs.find((d) => d.id === editor.id)
    expect(adminDoc?.name).toBe(admin.name)
    expect(adminDoc?.email).toBeUndefined()
    expect(ownDoc?.email).toBe('ed@example.com')
  })

  it('can delete a super admin when another remains', async () => {
    const a = await make('a@example.com', 'super-admin')
    await make('b@example.com', 'super-admin')
    await expect(
      payload.delete({
        collection: 'users',
        id: a.id,
        user: { ...a, collection: 'users' },
        overrideAccess: false,
      }),
    ).resolves.toBeTruthy()
  })
})
