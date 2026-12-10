import { afterEach, describe, expect, it, vi } from 'vitest'
import { requireEnv } from '../env'

describe('requireEnv', () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it('returns the value when the variable is set', () => {
    vi.stubEnv('GASTRO_TEST_VAR', 'deger')
    expect(requireEnv('GASTRO_TEST_VAR')).toBe('deger')
  })

  it('throws an error naming the variable when it is missing', () => {
    vi.stubEnv('GASTRO_TEST_VAR', undefined)
    expect(() => requireEnv('GASTRO_TEST_VAR')).toThrow(/GASTRO_TEST_VAR/)
  })

  it('throws when the variable is empty or whitespace', () => {
    vi.stubEnv('GASTRO_TEST_VAR', '  ')
    expect(() => requireEnv('GASTRO_TEST_VAR')).toThrow(/GASTRO_TEST_VAR/)
  })
})
