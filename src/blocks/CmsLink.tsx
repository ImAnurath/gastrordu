import Link from 'next/link'
import type { ReactNode } from 'react'
import { resolveLinkHref, type LinkValue } from '@/payload/fields/link'

/** Renders a CMS link group; nothing if the href is unsafe/unresolved. Falls back to `fallbackLabel`. */
export function CmsLink({
  link,
  className,
  fallbackLabel,
  children,
}: {
  link: LinkValue | null | undefined
  className?: string
  fallbackLabel?: string
  children?: ReactNode
}) {
  const href = resolveLinkHref(link)
  const label = children ?? link?.label ?? fallbackLabel
  if (!href || !label) return null
  if (href.startsWith('/')) {
    return (
      <Link href={href} className={className}>
        {label}
      </Link>
    )
  }
  const external = /^https?:/i.test(href)
  return (
    <a
      href={href}
      className={className}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {label}
    </a>
  )
}

export const hasLink = (link: LinkValue | null | undefined): boolean => resolveLinkHref(link) !== null
