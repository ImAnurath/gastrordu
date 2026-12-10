// @vitest-environment node
import config from '@payload-config'
import { getPayload, type Payload, type RequiredDataFromCollectionSlug } from 'payload'
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'

let payload: Payload

const STRONG = 'Gastro2026Ordu'

// Payload ValidationError carrying our Turkish policy message on the password path
const passwordError = (message: string) => ({
  name: 'ValidationError',
  data: expect.objectContaining({
    errors: [expect.objectContaining({ path: 'password', message })],
  }),
})

describe('users collection', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })

  beforeEach(async () => {
    await payload.delete({
      collection: 'users',
      where: { id: { exists: true } },
      context: { allowLastSuperAdminDelete: true },
    })
  })

  afterAll(async () => {
    await payload?.destroy()
  })

  it('creates a super admin with a strong password', async () => {
    const doc = await payload.create({
      collection: 'users',
      data: { email: 'admin@example.com', password: STRONG, name: 'Test', role: 'super-admin' },
    })
    expect(doc.role).toBe('super-admin')
    expect(doc.name).toBe('Test')
  })

  it('defaults role to editor', async () => {
    // the very first user is forced to super-admin, so seed one first
    await payload.create({
      collection: 'users',
      data: { email: 'root@example.com', password: STRONG, name: 'Root', role: 'super-admin' },
    })
    const doc = await payload.create({
      collection: 'users',
      // role deliberately omitted to exercise defaultValue (the generated type marks it required)
      data: { email: 'editor@example.com', password: STRONG, name: 'Editör' } as RequiredDataFromCollectionSlug<'users'>,
    })
    expect(doc.role).toBe('editor')
  })

  it('rejects a weak password on create', async () => {
    await expect(
      payload.create({
        collection: 'users',
        data: { email: 'weak@example.com', password: 'kisa', name: 'Test', role: 'editor' },
      }),
    ).rejects.toMatchObject(passwordError('Şifre en az 10 karakter olmalıdır.'))
    const { totalDocs } = await payload.count({ collection: 'users' })
    expect(totalDocs).toBe(0)
  })

  it('rejects an empty password on create', async () => {
    await expect(
      payload.create({
        collection: 'users',
        data: { email: 'empty@example.com', password: '', name: 'Test', role: 'editor' },
      }),
    ).rejects.toThrow()
    const { totalDocs } = await payload.count({ collection: 'users' })
    expect(totalDocs).toBe(0)
  })

  it('rejects a weak password on password change, accepts a strong one', async () => {
    const user = await payload.create({
      collection: 'users',
      data: { email: 'change@example.com', password: STRONG, name: 'Test', role: 'editor' },
    })

    await expect(
      payload.update({ collection: 'users', id: user.id, data: { password: 'sadeceharfler' } }),
    ).rejects.toMatchObject(passwordError('Şifre en az bir rakam içermelidir.'))
    // the old password still works
    await expect(
      payload.login({ collection: 'users', data: { email: 'change@example.com', password: STRONG } }),
    ).resolves.toHaveProperty('token')

    await payload.update({ collection: 'users', id: user.id, data: { password: 'YeniSifre2027' } })
    await expect(
      payload.login({ collection: 'users', data: { email: 'change@example.com', password: 'YeniSifre2027' } }),
    ).resolves.toHaveProperty('token')
  })

  it('updates other fields without touching the password', async () => {
    const user = await payload.create({
      collection: 'users',
      data: { email: 'rename@example.com', password: STRONG, name: 'Eski', role: 'editor' },
    })
    const updated = await payload.update({ collection: 'users', id: user.id, data: { name: 'Yeni' } })
    expect(updated.name).toBe('Yeni')
  })
})
