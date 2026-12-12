import type { ReactNode } from 'react'
import { formatDateRangeTR, relativeTimeTR } from '../../../lib/format'
import type { DraftCollection, DraftItem } from './queries'

const ADMIN = '/admin/collections'
export const FAILED = 'Şu an yüklenemedi.'

export const TYPE_LABEL: Record<DraftCollection, string> = {
  pages: 'Sayfa',
  events: 'Etkinlik',
  news: 'Haber',
  announcements: 'Duyuru',
}

const UNKNOWN_EDITOR = 'Bilinmeyen kullanıcı'

export type Loaded<T> = { ok: true; data: T } | { ok: false }

/** Turns a thrown query into a failure state so one broken card never takes the dashboard down. */
export async function safe<T>(run: () => Promise<T>): Promise<Loaded<T>> {
  try {
    return { ok: true, data: await run() }
  } catch {
    return { ok: false }
  }
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="gastro-card" aria-label={title}>
      <h3 className="gastro-card__title">{title}</h3>
      {children}
    </section>
  )
}

function List<T>({
  state,
  empty,
  items,
}: {
  state: Loaded<T[]>
  empty: string
  items: (data: T[]) => ReactNode
}) {
  if (!state.ok) return <p className="gastro-card__note">{FAILED}</p>
  if (state.data.length === 0) return <p className="gastro-card__note">{empty}</p>
  return <ul className="gastro-card__list">{items(state.data)}</ul>
}

type EventRow = { id: number; title: string; startDate: string; endDate: string }
type ReportSummary = { count: number; latest: { id: number; path: string; count: number; lastSeen: string }[] }

export function UpcomingEventsCard({ state }: { state: Loaded<EventRow[]> }) {
  return (
    <Card title="Yaklaşan etkinlikler">
      <List
        state={state}
        empty="Yaklaşan etkinlik yok."
        items={(events) =>
          events.map((e) => (
            <li key={e.id}>
              <a href={`${ADMIN}/events/${e.id}`}>
                <strong>{e.title}</strong>
                <span>{formatDateRangeTR(e.startDate, e.endDate)}</span>
              </a>
            </li>
          ))
        }
      />
    </Card>
  )
}

export function DraftsCard({ state, now }: { state: Loaded<DraftItem[]>; now: Date }) {
  return (
    <Card title="Yayın bekleyen taslaklar">
      <List
        state={state}
        empty="Yayın bekleyen taslak yok."
        items={(drafts) =>
          drafts.map((d) => (
            <li key={`${d.collection}-${d.id}`}>
              <a href={`${ADMIN}/${d.collection}/${d.id}`}>
                <strong>{d.title}</strong>
                <span>
                  {TYPE_LABEL[d.collection]} · {d.editor ?? UNKNOWN_EDITOR} · {relativeTimeTR(d.updatedAt, now)}
                </span>
              </a>
            </li>
          ))
        }
      />
    </Card>
  )
}

export function RecentChangesCard({ state, now }: { state: Loaded<DraftItem[]>; now: Date }) {
  return (
    <Card title="Son değişiklikler">
      <List
        state={state}
        empty="Henüz değişiklik yok."
        items={(changes) =>
          changes.map((c, i) => (
            <li key={`${c.collection}-${c.id}-${i}`}>
              <a href={`${ADMIN}/${c.collection}/${c.id}`}>
                {`${c.editor ?? UNKNOWN_EDITOR} · ${TYPE_LABEL[c.collection]}: ${c.title} · ${relativeTimeTR(c.updatedAt, now)}`}
              </a>
            </li>
          ))
        }
      />
    </Card>
  )
}

// Built outside JSX: Next's pages-dir lint rule misreads the literal as a /pages route.
const reportHref = (rest: number | string) => `${ADMIN}/error-reports${typeof rest === 'number' ? `/${rest}` : rest}`

export function ErrorReportsCard({ state, now }: { state: Loaded<ReportSummary>; now: Date }) {
  const listHref = reportHref('?where[status][equals]=yeni')
  return (
    <Card title="Yeni hata bildirimleri">
      {!state.ok ? (
        <p className="gastro-card__note">{FAILED}</p>
      ) : state.data.count === 0 ? (
        <p className="gastro-card__note">Yeni hata bildirimi yok.</p>
      ) : (
        <>
          <ul className="gastro-card__list">
            {state.data.latest.map((r) => (
              <li key={r.id}>
                <a href={reportHref(r.id)}>
                  <strong>{r.path}</strong>
                  <span>
                    {r.count} kez · {relativeTimeTR(r.lastSeen, now)}
                  </span>
                </a>
              </li>
            ))}
          </ul>
          <a className="gastro-card__more" href={listHref}>
            Tüm hata bildirimleri ({state.data.count})
          </a>
        </>
      )}
    </Card>
  )
}
