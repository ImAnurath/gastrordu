import type { Field, TextFieldSingleValidation } from 'payload'

export const RESERVED_SLUGS: readonly string[] = [
  'home',
  'etkinlikler',
  'haberler',
  'admin',
  'api',
  'next',
  'festival',
  'program',
  'yarisma',
]

const TR_MAP: Record<string, string> = {
  ç: 'c', Ç: 'c', ğ: 'g', Ğ: 'g', ı: 'i', İ: 'i', ö: 'o', Ö: 'o', ş: 's', Ş: 's', ü: 'u', Ü: 'u',
}

export const slugify = (input: string): string =>
  input
    .replace(/[çÇğĞıİöÖşŞüÜ]/g, (c) => TR_MAP[c])
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const SLUG_SHAPE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

export const validateSlug = (value: string, reserved: readonly string[]): true | string => {
  if (!SLUG_SHAPE.test(value)) {
    return 'Web adresi yalnızca küçük harf (a-z), rakam ve tire içerebilir; boşluk veya Türkçe karakter kullanmayın.'
  }
  if (reserved.includes(value)) {
    return `"${value}" sistem tarafından kullanılıyor, lütfen başka bir web adresi seçin.`
  }
  return true
}

export const slugField = (opts: { reserved?: readonly string[]; from?: string } = {}): Field => {
  const { reserved = [], from = 'title' } = opts
  return {
    name: 'slug',
    type: 'text',
    label: 'Web adresi',
    required: true,
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      description: 'Sayfanın web adresi. Boş bırakırsanız başlıktan otomatik oluşturulur.',
    },
    hooks: {
      beforeValidate: [
        ({ value, siblingData }) => {
          if (typeof value === 'string' && value.trim()) return value.trim()
          const source = (siblingData as Record<string, unknown> | undefined)?.[from]
          return typeof source === 'string' ? slugify(source) : value
        },
      ],
    },
    validate: ((value: string | null | undefined) => {
      if (!value) return 'Web adresi zorunludur.'
      return validateSlug(value, reserved)
    }) as TextFieldSingleValidation,
  }
}
