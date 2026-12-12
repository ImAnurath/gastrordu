import { describe, expect, it, vi } from 'vitest'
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

type Rule = { source: string; headers: { key: string; value: string }[] }
const cspValue = (rules: Rule[]) =>
  rules.flatMap((r) => r.headers).find((h) => h.key === 'Content-Security-Policy')!.value

describe('next.config security headers', () => {
  it('sets the baseline security headers on every path', async () => {
    expect(typeof config.headers).toBe('function')
    const rules = await config.headers!()
    const base = rules.find((r) => r.source === '/:path*')!
    const map = Object.fromEntries(base.headers.map((h) => [h.key, h.value]))
    expect(map['Strict-Transport-Security']).toBe('max-age=63072000; includeSubDomains; preload')
    expect(map['X-Content-Type-Options']).toBe('nosniff')
    expect(map['Referrer-Policy']).toBe('strict-origin-when-cross-origin')
    expect(map['X-Frame-Options']).toBe('SAMEORIGIN')
    expect(map['Permissions-Policy']).toBe('camera=(), microphone=(), geolocation=()')
    expect(map['Content-Security-Policy']).toBeUndefined()
  })

  it('applies CSP to public paths only, never /admin or /api', async () => {
    const rules = await config.headers!()
    const csp = rules.find((r) => r.headers.some((h) => h.key === 'Content-Security-Policy'))!
    const re = new RegExp(`^${csp.source}$`)
    expect(re.test('/')).toBe(true)
    expect(re.test('/etkinlikler/x')).toBe(true)
    expect(re.test('/administrasyon')).toBe(true)
    expect(re.test('/admin')).toBe(false)
    expect(re.test('/admin/collections/pages')).toBe(false)
    expect(re.test('/api/users/login')).toBe(false)
  })

  it('CSP frame-src allows exactly maps, youtube-nocookie and vimeo', async () => {
    const value = cspValue(await config.headers!())
    const dir = Object.fromEntries(value.split('; ').map((d) => [d.split(' ')[0], d.split(' ').slice(1)]))
    expect(dir['frame-src']).toEqual([
      'https://www.google.com',
      'https://www.youtube-nocookie.com',
      'https://player.vimeo.com',
    ])
    expect(dir['frame-ancestors']).toEqual(["'self'"])
    expect(value).not.toContain('undefined')
  })

  it("allows 'unsafe-eval' only in development (React dev tooling), never otherwise", async () => {
    const scriptSrc = (v: string) => v.split('; ').find((d) => d.startsWith('script-src '))!
    vi.stubEnv('NODE_ENV', 'development')
    const dev = cspValue(await config.headers!())
    vi.stubEnv('NODE_ENV', 'production')
    const prod = cspValue(await config.headers!())
    vi.stubEnv('NODE_ENV', 'test')
    const test = cspValue(await config.headers!())
    vi.unstubAllEnvs()
    expect(scriptSrc(dev)).toBe("script-src 'self' 'unsafe-inline' 'unsafe-eval'")
    expect(scriptSrc(prod)).toBe("script-src 'self' 'unsafe-inline'")
    expect(scriptSrc(test)).toBe("script-src 'self' 'unsafe-inline'")
  })

  it('includes the R2 public origin in img-src and media-src when configured', async () => {
    vi.stubEnv('R2_PUBLIC_URL', 'https://cdn.example.com/bucket')
    const value = cspValue(await config.headers!())
    vi.unstubAllEnvs()
    expect(value).toContain("img-src 'self' data: blob: https://cdn.example.com;")
    expect(value).toContain("media-src 'self' https://cdn.example.com;")
  })

  it('lets the worker fetch R2 photos (connect-src includes the R2 origin)', async () => {
    const connectSrc = (v: string) => v.split('; ').find((d) => d.startsWith('connect-src '))!
    vi.stubEnv('R2_PUBLIC_URL', 'https://media.example.com/bucket')
    const withR2 = cspValue(await config.headers!())
    vi.stubEnv('R2_PUBLIC_URL', '')
    const withoutR2 = cspValue(await config.headers!())
    vi.unstubAllEnvs()
    expect(connectSrc(withR2)).toBe("connect-src 'self' https://media.example.com")
    expect(connectSrc(withoutR2)).toBe("connect-src 'self'")
  })
})

describe('next.config service worker', () => {
  it('serves the worker script uncached', async () => {
    const rules = await config.headers!()
    const sw = rules.find((r) => r.source === '/serwist/sw.js')!
    expect(sw.headers).toContainEqual({ key: 'Cache-Control', value: 'no-cache' })
  })
})

describe('next.config server packages', () => {
  // The production build bundles server packages per graph (admin pages vs API routes).
  // Two copies of `payload` break `instanceof ValidationError` in the REST error handler
  // whenever Payload was first initialised from the other graph: field errors then lose
  // their message (wave 1 audit, finding 1). Keeping it external gives one shared copy.
  it('never bundles payload, so there is one ValidationError class', () => {
    expect(config.serverExternalPackages).toContain('payload')
  })

  it('keeps esbuild external so the Serwist route can bundle the worker', () => {
    expect(config.serverExternalPackages).toEqual(expect.arrayContaining(['payload', 'esbuild', 'esbuild-wasm']))
  })
})

describe('next.config file tracing', () => {
  it('ships the share image fonts and logo with the /og routes', () => {
    const includes = config.outputFileTracingIncludes?.['/og/**']
    expect(includes).toEqual(expect.arrayContaining(['./src/og/fonts/**', './public/logo.png']))
  })
})
