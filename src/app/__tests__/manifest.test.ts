import { describe, expect, it } from 'vitest'
import manifest from '../manifest'

describe('web app manifest', () => {
  it('describes an installable Turkish app starting at /', () => {
    const m = manifest()
    expect(m).toMatchObject({
      name: 'GastroOrdu',
      short_name: 'GastroOrdu',
      lang: 'tr',
      start_url: '/',
      display: 'standalone',
      theme_color: '#16263F',
      background_color: '#F4F0E5',
    })
    expect(m.icons?.map((i) => i.sizes)).toEqual(['192x192', '512x512', '512x512'])
    expect(m.icons?.[2].purpose).toBe('maskable')
  })
})
