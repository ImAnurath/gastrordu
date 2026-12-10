import { describe, expect, it } from 'vitest'
import config from '../../next.config'

const EVENT = '/etkinlikler/2026-gastro-ordu-festivali'

describe('next.config redirects', () => {
  it('permanently redirects the old festival routes to the 2026 event page', async () => {
    expect(typeof config.redirects).toBe('function')
    const redirects = await config.redirects!()
    expect(redirects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ source: '/festival', destination: EVENT, permanent: true }),
        expect.objectContaining({ source: '/program', destination: `${EVENT}#program`, permanent: true }),
        expect.objectContaining({ source: '/yarisma', destination: `${EVENT}#yarisma`, permanent: true }),
      ]),
    )
  })

  it('does not redirect pages that are now CMS pages', async () => {
    const sources = (await config.redirects!()).map((r) => r.source)
    expect(sources).not.toContain('/lezzetler')
    expect(sources).not.toContain('/iletisim')
  })
})
