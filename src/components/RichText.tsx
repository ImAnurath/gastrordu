import type { ReactNode } from 'react'
import { RichText as LexicalRichText, type JSXConvertersFunction } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { resolveLinkHref, type LinkValue } from '@/payload/fields/link'
import { isSafeUrl } from '@/payload/validation/url'

type LinkNode = {
  children: unknown[]
  fields: { url?: string; linkType?: string; newTab?: boolean; doc?: LinkValue['reference'] }
}

/** Hrefs are always vetted: unsafe or unresolved links render as plain text. */
const converters: JSXConvertersFunction = ({ defaultConverters }) => {
  const render = ({ node, nodesToJSX }: { node: unknown; nodesToJSX: (a: { nodes: unknown[] }) => ReactNode[] }) => {
    const n = node as LinkNode
    const children = nodesToJSX({ nodes: n.children })
    const href =
      n.fields.linkType === 'internal'
        ? resolveLinkHref({ type: 'internal', reference: n.fields.doc })
        : n.fields.url && isSafeUrl(n.fields.url, { allowMailTel: true, allowRelative: true })
          ? n.fields.url
          : null
    if (!href) return <>{children}</>
    return (
      <a href={href} target={n.fields.newTab ? '_blank' : undefined} rel={n.fields.newTab ? 'noopener noreferrer' : undefined}>
        {children}
      </a>
    )
  }
  return { ...defaultConverters, link: render, autolink: render } as never
}

const BASE =
  'font-body text-lg leading-relaxed text-[#3C4A5C] [&_p]:mb-[18px] [&_p:last-child]:mb-0 [&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:font-heading [&_h2]:text-[28px] [&_h2]:font-extrabold [&_h2]:text-navy [&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:font-heading [&_h3]:text-[22px] [&_h3]:font-bold [&_h3]:text-navy [&_ul]:mb-[18px] [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-[18px] [&_ol]:list-decimal [&_ol]:pl-6 [&_a]:font-semibold [&_a]:text-coral-deep [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-coral [&_blockquote]:pl-4 [&_blockquote]:italic'

export function RichText({ data, className = BASE }: { data?: unknown; className?: string }) {
  if (!data || typeof data !== 'object' || !('root' in data)) return null
  return (
    <LexicalRichText
      data={data as SerializedEditorState}
      converters={converters}
      className={className}
    />
  )
}
