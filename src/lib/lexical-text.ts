const INLINE = new Set(['text', 'linebreak', 'tab', 'link', 'autolink'])

type LexNode = { type?: unknown; text?: unknown; children?: unknown }

const walk = (node: unknown): string => {
  if (!node || typeof node !== 'object') return ''
  const { type, text, children } = node as LexNode
  if (typeof text === 'string') return text
  if (type === 'linebreak' || type === 'tab') return ' '
  if (!Array.isArray(children)) return ''
  // Inline runs (bold, links) stay together; blocks (paragraphs, list items) get a space.
  return children
    .map((c) => {
      const inline = INLINE.has((c as LexNode | null)?.type as string)
      return inline ? walk(c) : ` ${walk(c)} `
    })
    .join('')
}

/** The plain text of a Lexical document, blocks separated by a space; '' for anything else. */
export const lexicalText = (data: unknown): string => {
  const root = (data as { root?: unknown } | null | undefined)?.root
  return walk(root).replace(/\s+/g, ' ').trim()
}
