import { describe, expect, it } from 'vitest'
import { offlineUrls } from '../offline-urls'

describe('offlineUrls', () => {
  it('saves the home page and the current festival', () => {
    expect(offlineUrls([{ slug: 'ordu-2027' }])).toEqual(['/', '/etkinlikler/ordu-2027'])
  })
  it('saves only the home page when there is no upcoming festival', () => {
    expect(offlineUrls([])).toEqual(['/'])
  })
  it('ignores an event without a slug and any event after the first', () => {
    expect(offlineUrls([{ slug: null }, { slug: 'b' }])).toEqual(['/'])
    expect(offlineUrls([{ slug: 'a' }, { slug: 'b' }])).toEqual(['/', '/etkinlikler/a'])
  })
})
