// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const m = vi.hoisted(() => ({ payload: { fake: true }, getPayload: vi.fn(), record: vi.fn() }))
vi.mock('payload', () => ({ getPayload: m.getPayload }))
vi.mock('@payload-config', () => ({ default: { config: true } }))
vi.mock('@/lib/record-error-report', () => ({ recordErrorReport: m.record }))

import { onRequestError } from '../instrumentation'

const err = (message: string, digest?: string) => Object.assign(new Error(message), digest ? { digest } : {})
const req = (path: string) => ({ path, method: 'GET', headers: { 'user-agent': 'UA/1' } })
const ctx = {
  routerKind: 'App Router',
  routePath: '/(site)/[slug]',
  routeType: 'render',
  renderSource: 'react-server-components',
  revalidateReason: undefined,
} as const

describe('onRequestError', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    m.getPayload.mockResolvedValue(m.payload)
    m.record.mockResolvedValue('created')
    vi.stubEnv('NEXT_RUNTIME', 'nodejs')
  })
  afterEach(() => vi.unstubAllEnvs())

  it('records a server error with its digest, path (no query), message and user agent', async () => {
    await onRequestError(err('boom', '123'), req('/etkinlikler/x?_rsc=1'), ctx)
    expect(m.getPayload).toHaveBeenCalledWith({ config: { config: true } })
    expect(m.record).toHaveBeenCalledWith(m.payload, {
      digest: '123',
      path: '/etkinlikler/x',
      kind: 'server',
      message: 'boom',
      userAgent: 'UA/1',
    })
  })

  it.each(['/admin', '/admin/collections/pages', '/api/pages'])('skips %s', async (path) => {
    await onRequestError(err('boom', '123'), req(path), ctx)
    expect(m.getPayload).not.toHaveBeenCalled()
    expect(m.record).not.toHaveBeenCalled()
  })

  it('skips the edge runtime', async () => {
    vi.stubEnv('NEXT_RUNTIME', 'edge')
    await onRequestError(err('boom', '123'), req('/a'), ctx)
    expect(m.record).not.toHaveBeenCalled()
  })

  it('skips an error without a digest (nothing the error page could match)', async () => {
    await onRequestError(err('boom'), req('/a'), ctx)
    expect(m.record).not.toHaveBeenCalled()
  })

  it('never throws when Payload cannot start', async () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    m.getPayload.mockRejectedValue(new Error('db down'))
    await expect(onRequestError(err('boom', '123'), req('/a'), ctx)).resolves.toBeUndefined()
    expect(log).toHaveBeenCalled()
    log.mockRestore()
  })
})
