import { describe, expect, it } from 'vitest'
import { foldEntry, foldTR, highlight, isSearchable, queryWords, searchEntries, searchFolded, snippet, type SearchEntry } from '../search'

const entry = (o: Partial<SearchEntry> & { title: string }): SearchEntry => ({
  kind: 'event',
  href: `/etkinlikler/${o.title}`,
  dateLabel: '',
  sort: 0,
  summary: '',
  text: '',
  ...o,
})

const E: SearchEntry[] = [
  entry({ title: 'Ordu Fındık Hasat Şenliği', sort: 3, summary: 'Hasat zamanı', text: 'Bahçelerde toplanma' }),
  entry({ title: 'Pide Yarışması', sort: 2, summary: 'En iyi pide ustası', text: 'Jüri fındık yağı kullanmaz' }),
  entry({ kind: 'news', title: 'Başvurular açıldı', sort: 1, summary: 'Yarışma için başvuru', text: 'Pide ve fındık standı' }),
]
const titles = (r: SearchEntry[]) => r.map((e) => e.title)

describe('foldTR', () => {
  it('folds Turkish letters and keeps the length', () => {
    expect(foldTR('İSTANBUL Iğdır')).toBe('istanbul igdir')
    expect(foldTR('İSTANBUL Iğdır')).toHaveLength('İSTANBUL Iğdır'.length)
    expect(foldTR('ÇĞİÖŞÜ çğıöşü âîû ÂÎÛ')).toBe('cgiosu cgiosu aiu aiu')
    expect(foldTR('😀 Ş')).toHaveLength('😀 Ş'.length)
  })
})

describe('isSearchable', () => {
  it('needs two letters or digits', () => {
    expect(isSearchable('pi')).toBe(true)
    expect(isSearchable('2026')).toBe(true)
    for (const q of ['', 'a', ' a ', '..', '! ?', '😀😀']) expect(isSearchable(q)).toBe(false)
  })
})

describe('decomposed accents', () => {
  const dec = 's\u0327enlik'
  it('foldTR and highlight keep the length and join back with emoji and combining marks', () => {
    const s = `😀 ${dec} İ`
    expect(foldTR(s)).toHaveLength(s.length)
    expect(highlight(s, ['enlik']).map((p) => p.text).join('')).toBe(s)
    expect(highlight(s, ['😀']).map((p) => p.text).join('')).toBe(s)
  })
  it('queryWords and searchEntries treat a decomposed query like the composed one', () => {
    expect(queryWords(dec)).toEqual(['senlik'])
    expect(titles(searchEntries([entry({ title: 'Hasat Şenlik' })], dec))).toEqual(['Hasat Şenlik'])
  })
})

describe('queryWords', () => {
  it('folds, splits on non letters and digits, and keeps at most 8', () => {
    expect(queryWords('  Fındık,  Hasat-2026 ')).toEqual(['findik', 'hasat', '2026'])
    expect(queryWords('a b c d e f g h i j')).toHaveLength(8)
    expect(queryWords('...')).toEqual([])
  })
})

describe('searchEntries', () => {
  it('finds the entry however the word is typed', () => {
    for (const q of ['FINDIK', 'findik', 'fındık', 'Fındık']) expect(titles(searchEntries(E, q))).toContain('Ordu Fındık Hasat Şenliği')
  })

  it('needs every word in the same entry', () => {
    expect(titles(searchEntries(E, 'findik yarisma'))).toEqual(['Pide Yarışması', 'Başvurular açıldı'])
    expect(searchEntries(E, 'hasat yarisma')).toEqual([])
  })

  it('returns nothing for short, empty or regex-like input', () => {
    expect(searchEntries(E, 'a')).toEqual([])
    expect(searchEntries(E, ' ')).toEqual([])
    expect(searchEntries(E, '.*(')).toEqual([])
  })

  it('ranks a title match above a summary or body match', () => {
    expect(titles(searchEntries(E, 'pide'))).toEqual(['Pide Yarışması', 'Başvurular açıldı'])
    expect(titles(searchEntries(E, 'findik'))[0]).toBe('Ordu Fındık Hasat Şenliği')
  })

  it('ranks the start of a title word above the middle of one', () => {
    const r = searchEntries([entry({ title: 'Dalfındık', sort: 9 }), entry({ title: 'Fındıkkıran', sort: 1 })], 'findik')
    expect(titles(r)).toEqual(['Fındıkkıran', 'Dalfındık'])
  })

  it('sorts equal scores newest first', () => {
    const r = searchEntries([entry({ title: 'Pide A', sort: 1 }), entry({ title: 'Pide B', sort: 5 })], 'pide')
    expect(titles(r)).toEqual(['Pide B', 'Pide A'])
  })
})

// şenlik → şenliği, kebap → kebabı: the last letter softens before a vowel.
describe('softened word endings', () => {
  it('finds şenliği, fındığı and kebabı from their dictionary form', () => {
    expect(titles(searchEntries(E, 'şenlik'))).toEqual(['Ordu Fındık Hasat Şenliği'])
    expect(titles(searchEntries(E, 'fındık senlik'))).toEqual(['Ordu Fındık Hasat Şenliği'])
    expect(titles(searchEntries([entry({ title: 'Ordu kebabı' })], 'kebap'))).toEqual(['Ordu kebabı'])
  })

  it('leaves short words alone', () => {
    expect(searchEntries([entry({ title: 'Kabak tatlısı' })], 'kap')).toEqual([])
    expect(searchEntries([entry({ title: 'Çoğu zaman' })], 'çok')).toEqual([])
  })

  it('marks the softened word and shows the text around it', () => {
    expect(highlight('Hasat Şenliği', ['senlik'])).toEqual([
      { text: 'Hasat ', hit: false },
      { text: 'Şenliğ', hit: true },
      { text: 'i', hit: false },
    ])
    const e = foldEntry(entry({ title: 'x', summary: 'Özet', text: 'Hasat şenliği başlıyor' }))
    expect(snippet(e, ['senlik'])).toBe('Hasat şenliği başlıyor')
  })
})

describe('searchFolded', () => {
  it('finds the same entries in the same order as searchEntries', () => {
    const folded = E.map(foldEntry)
    for (const q of ['FINDIK', 'pide', 'findik yarisma', 'hasat yarisma', 'a', '.*(']) {
      expect(searchFolded(folded, q).map((f) => f.entry)).toEqual(searchEntries(E, q))
    }
  })
})

describe('highlight', () => {
  it('splits the original string on the folded match', () => {
    expect(highlight('Fındık Hasat Şenliği', ['senlig'])).toEqual([
      { text: 'Fındık Hasat ', hit: false },
      { text: 'Şenliğ', hit: true },
      { text: 'i', hit: false },
    ])
    expect(highlight('İçli köfte', ['icli'])[0]).toEqual({ text: 'İçli', hit: true })
  })

  it('merges overlapping hits and always joins back to the input', () => {
    const parts = highlight('Fındık Hasat', ['findik', 'dik h', 'ındık', 'hasat'])
    expect(parts.filter((p) => p.hit)).toEqual([{ text: 'Fındık Hasat', hit: true }])
    const s = 'Ordu Fındık Hasat Şenliği'
    expect(highlight(s, ['ordu', 'rdu f', 'zzz']).map((p) => p.text).join('')).toBe(s)
    expect(highlight('abc', [])).toEqual([{ text: 'abc', hit: false }])
    expect(highlight('', ['a'])).toEqual([])
  })
})

describe('snippet', () => {
  const long = `${'Bu bir uzun metindir. '.repeat(15)}Fındık hasadı burada geçer ${'ve devam eder. '.repeat(15)}`

  it('uses the summary when it holds a hit', () => {
    expect(snippet(foldEntry(entry({ title: 'x', summary: 'Hasat zamanı', text: long })), ['hasat'])).toBe('Hasat zamanı')
  })

  it('shows the text around a body hit with ellipses', () => {
    const s = snippet(foldEntry(entry({ title: 'x', summary: 'Başka şey', text: long })), ['findik'])
    expect(s.startsWith('…')).toBe(true)
    expect(s.endsWith('…')).toBe(true)
    expect(s).toContain('Fındık')
    expect(s.length).toBeLessThan(220)
  })

  it('falls back to the summary when nothing matches the text', () => {
    expect(snippet(foldEntry(entry({ title: 'x', summary: 'Özet', text: 'hiç' })), ['findik'])).toBe('Özet')
    expect(snippet(foldEntry(entry({ title: 'x', summary: 'Özet', text: '' })), ['findik'])).toBe('Özet')
  })

  it('does not put an ellipsis where nothing was cut', () => {
    expect(snippet(foldEntry(entry({ title: 'x', summary: '', text: 'Kısa fındık metni' })), ['findik'])).toBe('Kısa fındık metni')
  })
})
