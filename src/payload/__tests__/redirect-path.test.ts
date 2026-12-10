import { describe, expect, it } from 'vitest'
import { isContentPath } from '../collections/Redirects'

describe('isContentPath', () => {
  it.each(['/a-b', '/etkinlikler/x', '/haberler/y'])('accepts the content route %s', (path) => {
    expect(isContentPath(path)).toBe(true)
  })

  it.each(['/', '/admin', '/etkinlikler', '/a/b/c', 'https://x.com', '/A', '//evil'])('rejects %s', (path) => {
    expect(isContentPath(path)).toBe(false)
  })
})
