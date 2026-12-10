'use client'

import { usePathname } from 'next/navigation'

/**
 * Leaves preview and returns to the page being previewed (the exit route validates
 * `path`). A GET form, not <Link>: a prefetch would hit the exit route and end preview.
 */
export function ExitPreviewForm() {
  const pathname = usePathname() ?? '/'
  return (
    <form method="GET" action="/next/exit-preview" className="inline">
      <input type="hidden" name="path" value={pathname} />
      <button type="submit" className="cursor-pointer border-none bg-transparent p-0 font-bold text-inherit underline">
        Önizlemeden çık
      </button>
    </form>
  )
}
