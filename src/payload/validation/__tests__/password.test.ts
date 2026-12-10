import { describe, expect, it } from 'vitest'
import { validatePassword } from '../password'

describe('validatePassword', () => {
  it('rejects a password shorter than 10 characters', () => {
    expect(typeof validatePassword('kisa1')).toBe('string')
  })

  it('rejects a password without a digit', () => {
    expect(typeof validatePassword('sadeceharfler')).toBe('string')
  })

  it('rejects a password without a letter', () => {
    expect(typeof validatePassword('1234567890')).toBe('string')
  })

  it('accepts a password with 10+ characters, a letter and a digit', () => {
    expect(validatePassword('Gastro2026Ordu')).toBe(true)
  })
})
