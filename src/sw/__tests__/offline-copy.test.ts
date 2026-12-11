// @vitest-environment node
import { describe, expect, it } from 'vitest'
import { markOfflineCopy } from '../offline-copy'

describe('markOfflineCopy', () => {
  it('marks an HTML copy served offline, leaves other types alone', async () => {
    const html = await (await markOfflineCopy(new Response('<html><head><title>T</title></head></html>', { headers: { 'content-type': 'text/html; charset=utf-8' } }))).text()
    expect(html).toContain('<meta name="gastro-offline-copy" content="1"></head>')
    const rsc = new Response('1:x', { headers: { 'content-type': 'text/x-component' } })
    expect(await (await markOfflineCopy(rsc)).text()).toBe('1:x')
  })

  it('keeps the status and headers, and marks only the first </head>', async () => {
    const res = new Response('<html><head></head><body>"</head>"</body></html>', {
      status: 200,
      headers: { 'content-type': 'text/html', 'x-test': 'a', 'content-length': '47' },
    })
    const out = await markOfflineCopy(res)
    expect(out.status).toBe(200)
    expect(out.headers.get('x-test')).toBe('a')
    expect(out.headers.get('content-length')).toBeNull()
    expect((await out.text()).match(/gastro-offline-copy/g)).toHaveLength(1)
  })

  // A saved answer keeps the server's gzip and chunked headers, but its body is already decoded.
  // Re-sent with those headers, the browser tries to un-gzip plain text and the page fails.
  it('drops the transfer headers that no longer describe the new body', async () => {
    const res = new Response('<html><head></head></html>', {
      headers: { 'content-type': 'text/html', 'content-encoding': 'gzip', 'transfer-encoding': 'chunked' },
    })
    const out = await markOfflineCopy(res)
    expect(out.headers.get('content-encoding')).toBeNull()
    expect(out.headers.get('transfer-encoding')).toBeNull()
  })

  it('returns the very same response for non-HTML types', async () => {
    const json = new Response('{}', { headers: { 'content-type': 'application/json' } })
    expect(await markOfflineCopy(json)).toBe(json)
  })
})
