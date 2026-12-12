// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

const cms = vi.hoisted(() => ({ listEvents: vi.fn() }))
vi.mock('@/lib/cms', () => cms)

import { GET } from '../(site)/offline-urls.json/route'

const body = async () => (await GET()).json() as Promise<{ urls: string[]; festival: string | null }>

beforeEach(() => {
  cms.listEvents.mockReset()
})

describe('/offline-urls.json', () => {
  // offline.html compares `festival` with the pathname of each saved page.
  it('names the festival by its pathname, which is one of the saved pages', async () => {
    cms.listEvents.mockResolvedValue([{ slug: 'ordu-2027' }])
    const { urls, festival } = await body()
    expect(festival).toBe('/etkinlikler/ordu-2027')
    expect(urls).toContain(festival)
  })

  it('has no festival when nothing is upcoming, the event has no slug, or the events cannot be read', async () => {
    cms.listEvents.mockResolvedValue([])
    expect(await body()).toEqual({ urls: ['/'], festival: null })
    cms.listEvents.mockResolvedValue([{ slug: null }])
    expect(await body()).toEqual({ urls: ['/'], festival: null })
    vi.spyOn(console, 'error').mockImplementationOnce(() => {})
    cms.listEvents.mockRejectedValue(new Error('db down'))
    expect(await body()).toEqual({ urls: ['/'], festival: null })
  })
})
