import { describe, expect, it } from 'vitest'
import { lexicalText } from '../lexical-text'

const text = (t: string) => ({ type: 'text', text: t })
const para = (...children: unknown[]) => ({ type: 'paragraph', children })
const doc = (...children: unknown[]) => ({ root: { type: 'root', children } })

describe('lexicalText', () => {
  it('joins blocks with a space and keeps inline runs together', () => {
    expect(lexicalText(doc(para(text('Fındık '), text('hasadı')), para(text('başlıyor'))))).toBe('Fındık hasadı başlıyor')
  })

  it('reads nested lists and links', () => {
    const list = {
      type: 'list',
      children: [
        { type: 'listitem', children: [text('Pide')] },
        { type: 'listitem', children: [{ type: 'link', children: [text('Mısır'), text(' ekmeği')] }, para(text('alt'))] },
      ],
    }
    expect(lexicalText(doc(para(text('Menü')), list))).toBe('Menü Pide Mısır ekmeği alt')
  })

  it('collapses whitespace', () => {
    expect(lexicalText(doc(para(text('  a \n b ')), para(text('c'))))).toBe('a b c')
  })

  it('is empty for anything that is not a document', () => {
    for (const v of [null, undefined, 'x', 3, {}, { root: null }, { root: { children: 'x' } }]) expect(lexicalText(v)).toBe('')
  })
})
