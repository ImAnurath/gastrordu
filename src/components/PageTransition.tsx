import * as React from 'react'
import type { ReactNode } from 'react'

type ViewTransitionProps = {
  name?: string
  enter?: string
  exit?: string
  share?: string
  default?: string
  children?: ReactNode
}

// Only React canary (the copy Next bundles for App Router) has ViewTransition;
// the installed react 19.2 does not, and a named import of it would break there.
const ViewTransition = (React as unknown as { ViewTransition?: React.ComponentType<ViewTransitionProps> }).ViewTransition

/** Fades a whole page in and out on link navigation. Goes in page.tsx: layouts persist, so they never enter or exit. */
export function PageTransition({ children }: { children: ReactNode }) {
  if (!ViewTransition) return <>{children}</>
  return (
    <ViewTransition enter="page-enter" exit="page-exit" default="none">
      <div>{children}</div>
    </ViewTransition>
  )
}

/** Names a cover photo on a list card and on its detail page, so the photo moves between them. */
export function CoverTransition({ name, children }: { name?: string; children: ReactNode }) {
  if (!ViewTransition || !name) return <>{children}</>
  return (
    <ViewTransition name={name} share="cover-morph" default="none">
      {children}
    </ViewTransition>
  )
}
