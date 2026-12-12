import type { Payload, TypedUser } from 'payload'
import {
  DraftsCard,
  ErrorReportsCard,
  RecentChangesCard,
  UpcomingEventsCard,
  safe,
} from './dashboard/Cards'
import { newErrorReports, pendingDrafts, recentChanges, upcomingEvents } from './dashboard/queries'

const ADMIN = '/admin/collections'

/** Server component: resolves the home page id so the shortcut opens the editor directly. */
async function homeHref(payload: Payload): Promise<string> {
  try {
    const res = await payload.find({
      collection: 'pages',
      where: { slug: { equals: 'home' } },
      limit: 1,
      depth: 0,
      draft: true,
      pagination: false,
      select: {},
    })
    const id = res.docs[0]?.id
    if (id !== undefined) return `${ADMIN}/pages/${id}`
  } catch {
    // fall through to the list filter
  }
  return `${ADMIN}/pages?where[slug][equals]=home`
}

export async function Dashboard({ payload, user }: { payload: Payload; user?: TypedUser | null }) {
  const now = new Date()
  // Error reports are for super admins only: other roles never trigger the query.
  const isSuper = user?.role === 'super-admin'
  const [events, drafts, changes, reports] = await Promise.all([
    safe(() => upcomingEvents(payload, now, user)),
    safe(() => pendingDrafts(payload, user)),
    safe(() => recentChanges(payload, user)),
    isSuper ? safe(() => newErrorReports(payload, user)) : Promise.resolve(null),
  ])

  const shortcuts = [
    { href: await homeHref(payload), title: 'Ana sayfayı düzenle', hint: 'Başlık, görsel ve bölümler' },
    { href: `${ADMIN}/events/create`, title: 'Yeni etkinlik ekle', hint: 'Tarih, program ve görsel' },
    { href: `${ADMIN}/news/create`, title: 'Yeni haber ekle', hint: 'Haberler sayfasında yayınlanır' },
    { href: `${ADMIN}/media/create`, title: 'Medya yükle', hint: 'Fotoğraf veya video' },
  ]

  return (
    <section className="gastro-dashboard" aria-label="Hoş geldiniz">
      <h2 className="gastro-dashboard__title">Hoş geldiniz</h2>
      <p className="gastro-dashboard__lead">Aşağıdaki kısayollarla en sık yapılan işlere hemen başlayabilirsiniz.</p>
      <ul className="gastro-dashboard__shortcuts">
        {shortcuts.map((s) => (
          <li key={s.title}>
            <a href={s.href} className="gastro-dashboard__shortcut">
              <strong>{s.title}</strong>
              <span>{s.hint}</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="gastro-dashboard__cards">
        <UpcomingEventsCard state={events} />
        <DraftsCard state={drafts} now={now} />
        <RecentChangesCard state={changes} now={now} />
        {reports ? <ErrorReportsCard state={reports} now={now} /> : null}
      </div>
      <div className="gastro-dashboard__help">
        <h3>Hata yaptım, nasıl geri alırım?</h3>
        <ol>
          <li>Düzenlediğiniz sayfayı veya içeriği açın.</li>
          <li>Üstteki Sürümler sekmesine tıklayın.</li>
          <li>Dönmek istediğiniz eski sürümü seçin.</li>
          <li>
            <strong>Bu sürüme geri döndür</strong> düğmesine basın ve onaylayın. Seçtiğiniz sürüm hemen sitede
            yayınlanır.
          </li>
          <li>
            Önce kontrol etmek isterseniz düğmenin yanındaki oka tıklayıp <strong>Taslak olarak geri yükle</strong>{' '}
            seçeneğini kullanın; kontrol ettikten sonra Yayınla düğmesine basın.
          </li>
        </ol>
      </div>
    </section>
  )
}

export default Dashboard
