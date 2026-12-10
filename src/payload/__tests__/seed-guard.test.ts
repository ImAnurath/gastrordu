import { describe, expect, it } from 'vitest'
import { checkSeedGuard, shouldPushSchema } from '../env'

describe('checkSeedGuard', () => {
  it('allows a normal local seed', () => {
    expect(checkSeedGuard({ NODE_ENV: 'development' }, [])).toEqual({ ok: true })
    expect(checkSeedGuard({}, [])).toEqual({ ok: true })
  })

  it('refuses NODE_ENV=production without the override', () => {
    const r = checkSeedGuard({ NODE_ENV: 'production' }, [])
    expect(r.ok).toBe(false)
  })

  it('allows production only with the override AND NODE_ENV=production', () => {
    expect(checkSeedGuard({ NODE_ENV: 'production', SEED_ALLOW_PRODUCTION: '1' }, [])).toEqual({ ok: true })
    expect(checkSeedGuard({ NODE_ENV: 'production' }, ['--allow-production'])).toEqual({ ok: true })
  })

  it('refuses the override when NODE_ENV is not production (schema push would poison migrations)', () => {
    for (const env of [{ SEED_ALLOW_PRODUCTION: '1' }, { NODE_ENV: 'development', SEED_ALLOW_PRODUCTION: '1' }]) {
      const r = checkSeedGuard(env, [])
      expect(r.ok).toBe(false)
      if (!r.ok) expect(r.message).toMatch(/NODE_ENV=production/)
    }
    expect(checkSeedGuard({ NODE_ENV: 'development' }, ['--allow-production']).ok).toBe(false)
  })
})

describe('shouldPushSchema', () => {
  it('pushes only in local dev', () => {
    expect(shouldPushSchema({ NODE_ENV: 'development' })).toBe(true)
    expect(shouldPushSchema({})).toBe(true)
    expect(shouldPushSchema({ NODE_ENV: 'test' })).toBe(true)
  })

  it('never pushes in production or with the seed override', () => {
    expect(shouldPushSchema({ NODE_ENV: 'production' })).toBe(false)
    expect(shouldPushSchema({ NODE_ENV: 'development', SEED_ALLOW_PRODUCTION: '1' })).toBe(false)
  })
})
