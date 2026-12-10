import { NotFoundView, type NotFoundSuggestion } from '@/components/NotFoundView'
import { listNews } from '@/lib/cms'
import { formatDateTR } from '@/lib/format'
import { docPath } from '@/lib/preview'

export default async function NewsNotFound() {
  let suggestions: NotFoundSuggestion[] = []
  try {
    const news = await listNews({ limit: 3 })
    suggestions = news.map((n) => ({
      href: docPath('news', n.slug),
      title: n.title,
      meta: formatDateTR(n.date),
    }))
  } catch {
    // Suggestions are optional: render the plain 404.
  }
  return <NotFoundView section="news" suggestions={suggestions} />
}
