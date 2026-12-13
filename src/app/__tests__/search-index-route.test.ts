// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const cms = vi.hoisted(() => ({ listSearchEntries: vi.fn() }))
vi.mock('@/lib/cms', () => cms)

import { GET, revalidate } from '../(site)/arama-indeks.json/route'

const entry = { kind: 'news', href: '/haberler/x', title: 'X', dateLabel: '', sort: 1, summary: '', text: '' }

beforeEach(() => {
  cms.listSearchEntries.mockReset()
})
afterEach(() => {
  vi.unstubAllEnvs()
})

describe('/arama-indeks.json', () => {
  it('answers the entries and is rebuilt at most hourly', async () => {
    cms.listSearchEntries.mockResolvedValue([entry])
    expect(await (await GET()).json()).toEqual({ entries: [entry] })
    expect(revalidate).toBe(3600)
  })

  it('at build time, answers an empty list when the database is unreachable', async () => {
    vi.stubEnv('NEXT_PHASE', 'phase-production-build')
    vi.spyOn(console, 'error').mockImplementationOnce(() => {})
    cms.listSearchEntries.mockRejectedValue(new Error('db down'))
    expect(await (await GET()).json()).toEqual({ entries: [] })
  })

  it('at runtime, throws, so the last good copy stays cached', async () => {
    cms.listSearchEntries.mockRejectedValue(new Error('db down'))
    await expect(GET()).rejects.toThrow('db down')
  })
})
