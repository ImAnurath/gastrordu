/** Minimal Lexical (Payload richText) builders for seeding. */
const text = (value: string) => ({ type: 'text', version: 1, text: value, format: 0, detail: 0, mode: 'normal', style: '' })

const block = (type: string, extra: Record<string, unknown>, children: unknown[]) => ({
  type,
  version: 1,
  format: '',
  indent: 0,
  direction: 'ltr',
  ...extra,
  children,
})

export type LexicalNode = ReturnType<typeof block>

export const paragraph = (value: string): LexicalNode => block('paragraph', { textFormat: 0 }, [text(value)])

export const bulletList = (items: string[]): LexicalNode =>
  block(
    'list',
    { listType: 'bullet', start: 1, tag: 'ul' },
    items.map((item, i) => block('listitem', { value: i + 1 }, [text(item)])),
  )

export const lexicalRoot = (children: LexicalNode[]) => ({
  root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children },
})
