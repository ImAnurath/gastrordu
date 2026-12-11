// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const m = vi.hoisted(() => ({ payload: { fake: true }, record: vi.fn() }))
vi.mock('@/lib/cms', () => ({ getPayloadClient: async () => m.payload }))
vi.mock('@/lib/record-error-report', () => ({ recordErrorReport: m.record }))

import * as route from '../hata-bildir/route'

const SITE = 'https://gastroordu.com'

const post = (body: string, headers: Record<string, string> = {}) =>
  route.POST(
    new Request(`${SITE}/next/hata-bildir`, {
      method: 'POST',
      headers: { origin: SITE, 'content-type': 'application/json', 'user-agent': 'TestUA/1.0', ...headers },
      body,
    }),
  )

const valid = JSON.stringify({ digest: 'abc', path: '/etkinlikler/x?y=1', kind: 'server', note: 'Açılmadı' })

describe('POST /next/hata-bildir', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    m.record.mockResolvedValue('created')
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', SITE)
  })
  afterEach(() => vi.unstubAllEnvs())

  it('exports only POST, on the Node runtime', () => {
    expect(route.runtime).toBe('nodejs')
    expect(Object.keys(route).filter((k) => k !== 'runtime')).toEqual(['POST'])
  })

  it('204 for a valid report; records the sanitised input with the header user agent', async () => {
    const res = await post(valid)
    expect(res.status).toBe(204)
    expect(await res.text()).toBe('')
    expect(m.record).toHaveBeenCalledWith(m.payload, {
      digest: 'abc',
      path: '/etkinlikler/x',
      kind: 'server',
      note: 'Açılmadı',
      userAgent: 'TestUA/1.0',
    })
  })

  it('ignores a client-sent message and user agent; kind defaults to client', async () => {
    await post(JSON.stringify({ digest: 'abc', path: '/', message: 'fake', userAgent: 'fake' }))
    expect(m.record).toHaveBeenCalledWith(m.payload, {
      digest: 'abc',
      path: '/',
      kind: 'client',
      userAgent: 'TestUA/1.0',
    })
  })

  it.each([['https://evil.example'], ['http://gastroordu.com'], ['null']])('403 for Origin %s', async (origin) => {
    const res = await post(valid, { origin })
    expect(res.status).toBe(403)
    expect(await res.text()).toBe('')
    expect(m.record).not.toHaveBeenCalled()
  })

  it('403 without an Origin header', async () => {
    const res = await route.POST(new Request(`${SITE}/next/hata-bildir`, { method: 'POST', body: valid }))
    expect(res.status).toBe(403)
  })

  it('uses the request origin when NEXT_PUBLIC_SERVER_URL is unset', async () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', '')
    expect((await post(valid)).status).toBe(204)
    expect((await post(valid, { origin: 'https://other.example' })).status).toBe(403)
  })

  it('does not 500 on a malformed NEXT_PUBLIC_SERVER_URL; the request origin still works', async () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'not a url')
    expect((await post(valid)).status).toBe(204)
    expect((await post(valid, { origin: 'https://evil.example' })).status).toBe(403)
  })

  it('accepts the own origin of the request even when it differs from the configured one', async () => {
    vi.stubEnv('NEXT_PUBLIC_SERVER_URL', 'https://www.gastroordu.com')
    expect((await post(valid)).status).toBe(204)
    expect((await post(valid, { origin: 'https://www.gastroordu.com' })).status).toBe(204)
    expect((await post(valid, { origin: 'https://evil.example' })).status).toBe(403)
  })

  it('400 for a body over 4 KB', async () => {
    const res = await post(JSON.stringify({ digest: 'abc', path: '/', note: 'x'.repeat(5 * 1024) }))
    expect(res.status).toBe(400)
    expect(await res.text()).toBe('')
    expect(m.record).not.toHaveBeenCalled()
  })

  it.each([['not json'], [JSON.stringify({ path: '/' })], [JSON.stringify({ digest: 'a', path: 'https://evil/x' })]])(
    '400 for an invalid body %s',
    async (body) => {
      expect((await post(body)).status).toBe(400)
      expect(m.record).not.toHaveBeenCalled()
    },
  )

  it('503 when the report could not be saved (database down)', async () => {
    m.record.mockResolvedValue('failed')
    const res = await post(valid)
    expect(res.status).toBe(503)
    expect(await res.text()).toBe('')
  })

  it('503 when Payload cannot start', async () => {
    const err = vi.spyOn(console, 'error').mockImplementation(() => {})
    m.record.mockRejectedValue(new Error('no db'))
    expect((await post(valid)).status).toBe(503)
    err.mockRestore()
  })

  it('204 when the hourly cap drops a new report (nothing for the visitor to retry)', async () => {
    m.record.mockResolvedValue('dropped')
    expect((await post(valid)).status).toBe(204)
  })
})
