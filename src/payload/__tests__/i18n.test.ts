import { describe, expect, it } from 'vitest'
import { trOverrides } from '../i18n'

// Keys whose stock Turkish value in @payloadcms/translations is still English (found by the admin audit).
const AUDITED_KEYS = [
  'general.or',
  'general.of',
  'fields.chooseBetweenCustomTextOrDocument',
  'fields.itemsAndMore',
  'fields.relationTo',
  'version.confirmRevertToSaved',
  'validation.invalidBlock',
  'validation.invalidBlocks',
]

const get = (o: Record<string, unknown>, path: string): unknown =>
  path.split('.').reduce<unknown>((acc, k) => (acc as Record<string, unknown> | undefined)?.[k], o)

const flat = (o: Record<string, unknown>, out: string[] = []): string[] => {
  for (const v of Object.values(o)) {
    if (typeof v === 'object' && v) flat(v as Record<string, unknown>, out)
    else out.push(String(v))
  }
  return out
}

describe('trOverrides', () => {
  it('names the focal point picker in plain Turkish', () => {
    expect(trOverrides.upload).toEqual({
      crop: 'Kırp',
      setCropArea: 'Kırpma alanını ayarla',
      focalPointDescription:
        'Noktayı fotoğrafın en önemli yerine sürükleyin. Site fotoğrafı kırparken bu yeri görünür tutar.',
    })
  })

  it.each(AUDITED_KEYS)('overrides %s with a Turkish value', (key) => {
    const v = get(trOverrides as Record<string, unknown>, key)
    expect(typeof v).toBe('string')
    expect((v as string).length).toBeGreaterThan(0)
  })

  it('has no English connective words in any value', () => {
    for (const v of flat(trOverrides as Record<string, unknown>)) {
      expect(v).not.toMatch(/[A-Za-z]+ (or|and|the) /)
      expect(v).not.toMatch(/^(or|of)$/i)
    }
  })
})
