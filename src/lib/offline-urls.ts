import { docPath } from '@/lib/preview'

/** The pages the offline worker saves ahead: the home page and the current festival's page. */
export function offlineUrls(upcoming: { slug?: string | null }[]): string[] {
  const slug = upcoming[0]?.slug
  return slug ? ['/', docPath('events', slug)] : ['/']
}
