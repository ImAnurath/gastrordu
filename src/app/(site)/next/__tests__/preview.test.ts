// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest'

const m = vi.hoisted(() => ({
  auth: vi.fn(),
  enable: vi.fn(),
  disable: vi.fn(),
  redirect: vi.fn((to: string) => {
    throw new Error(`REDIRECT:${to}`)
  }),
}))
vi.mock('@/lib/cms', () => ({ getPayloadClient: async () => ({ auth: m.auth }) }))
vi.mock('next/headers', () => ({ draftMode: async () => ({ enable: m.enable, disable: m.disable, isEnabled: false }) }))
vi.mock('next/navigation', () => ({ redirect: m.redirect }))

import { GET as preview } from '../preview/route'
import { GET as exitPreview } from '../exit-preview/route'

const req = (url: string) => new Request(`http://localhost:3000${url}`, { headers: { cookie: 'payload-token=x' } })

describe('/next/preview', () => {
  beforeEach(() => vi.clearAllMocks())

  it('401 without an authenticated Payload user; draft mode stays off', async () => {
    m.auth.mockResolvedValue({ user: null })
    const res = await preview(req('/next/preview?path=%2Fhakkinda'))
    expect(res.status).toBe(401)
    expect(m.enable).not.toHaveBeenCalled()
  })

  it('authenticates with the request headers, enables draft mode and redirects to the path', async () => {
    m.auth.mockResolvedValue({ user: { id: 1 } })
    await expect(preview(req('/next/preview?path=%2Fetkinlikler%2Fe'))).rejects.toThrow('REDIRECT:/etkinlikler/e')
    expect(m.auth.mock.calls[0][0].headers.get('cookie')).toBe('payload-token=x')
    expect(m.enable).toHaveBeenCalled()
  })

  it.each(['https://evil.example', '//evil.example', '/\\evil.example', ''])('400 for unsafe path %j, before auth', async (p) => {
    m.auth.mockResolvedValue({ user: { id: 1 } })
    const res = await preview(req(`/next/preview?path=${encodeURIComponent(p)}`))
    expect(res.status).toBe(400)
    expect(m.enable).not.toHaveBeenCalled()
  })
})

describe('/next/exit-preview', () => {
  beforeEach(() => vi.clearAllMocks())

  it('disables draft mode and redirects home by default', async () => {
    await expect(exitPreview(req('/next/exit-preview'))).rejects.toThrow('REDIRECT:/')
    expect(m.disable).toHaveBeenCalled()
  })

  it('redirects to a safe path, ignores an unsafe one', async () => {
    await expect(exitPreview(req('/next/exit-preview?path=%2Fhaberler'))).rejects.toThrow('REDIRECT:/haberler')
    await expect(exitPreview(req('/next/exit-preview?path=%2F%2Fevil.example'))).rejects.toThrow(/^REDIRECT:\/$/)
  })
})
