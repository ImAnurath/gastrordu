// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

const m = vi.hoisted(() => ({
  isEnabled: true,
  auth: vi.fn(),
  find: vi.fn(),
  requestHeaders: new Headers({ cookie: 'payload-token=stale' }),
}))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: async () => ({ auth: m.auth, find: m.find }) }))
vi.mock('next/headers', () => ({
  draftMode: async () => ({ isEnabled: m.isEnabled }),
  headers: async () => m.requestHeaders,
}))

import { getPageBySlug } from '../cms'

const published = { id: 1, slug: 'hakkinda', title: 'Yayındaki' }
const draft = { id: 1, slug: 'hakkinda', title: 'Taslak' }

describe('getPageBySlug draft gating', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    m.isEnabled = true
    m.find.mockImplementation(async (args: { draft?: boolean }) => ({ docs: [args.draft ? draft : published] }))
  })

  it('draft mode on but no logged-in user (e.g. after logout) returns the published version', async () => {
    m.auth.mockResolvedValue({ user: null })
    expect((await getPageBySlug('hakkinda', { draft: true }))?.title).toBe('Yayındaki')
    expect(m.auth).toHaveBeenCalledWith({ headers: m.requestHeaders })
    expect(m.find).toHaveBeenCalledWith(expect.objectContaining({ draft: false, overrideAccess: false }))
  })

  it('draft mode on and a logged-in user reads the draft', async () => {
    m.auth.mockResolvedValue({ user: { id: 7 } })
    expect((await getPageBySlug('hakkinda', { draft: true }))?.title).toBe('Taslak')
  })

  it('a failing auth check falls back to published', async () => {
    m.auth.mockRejectedValue(new Error('db down'))
    expect((await getPageBySlug('hakkinda', { draft: true }))?.title).toBe('Yayındaki')
  })

  it('draft mode off never authenticates', async () => {
    m.isEnabled = false
    expect((await getPageBySlug('hakkinda', { draft: true }))?.title).toBe('Yayındaki')
    expect(m.auth).not.toHaveBeenCalled()
  })
})
