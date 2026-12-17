import { readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { CollectionSlug, Payload } from 'payload'
import { festival } from './data/festival'
import { flavors } from './data/flavors'
import { gallery } from './data/gallery'
import { giProducts } from './data/gi-products'
import { announcements as announcementData, news as newsData } from './data/news'
import { program } from './data/program'
import { sponsors } from './data/sponsors'
import { yarisma } from './data/yarisma'
import { bulletList, lexicalRoot, paragraph, type LexicalNode } from './lexical'

export type SeedReport = { created: Record<string, number>; skipped: Record<string, number> }
export type SeedOptions = { assetsDir?: string; logoPath?: string }

type Id = number | string
type Json = Record<string, unknown>

const EVENT_SLUG = '2026-gastro-ordu-festivali'
const EVENT_PATH = `/etkinlikler/${EVENT_SLUG}`
// A new object per call: Payload keeps it as req.context and the R2 storage plugin stores the
// uploaded file in it, so a shared object made every photo after the first skip its upload.
const noRevalidate = () => ({ disableRevalidate: true })

const MONTHS: Record<string, number> = {
  Ocak: 1, Şubat: 2, Mart: 3, Nisan: 4, Mayıs: 5, Haziran: 6,
  Temmuz: 7, Ağustos: 8, Eylül: 9, Ekim: 10, Kasım: 11, Aralık: 12,
}

/** Date-only values are stored at noon UTC (what the admin date picker writes) so no timezone shifts the day. */
const dayOnly = (iso: string) => `${iso.slice(0, 10)}T12:00:00.000Z`

/** "30 Temmuz 2026 · Perşembe" -> 2026-07-30 */
const parseDayLabel = (label: string): string => {
  const m = /(\d{1,2})\s+(\p{L}+)\s+(\d{4})/u.exec(label)
  const month = m ? MONTHS[m[2]] : undefined
  if (!m || !month) throw new Error(`Program günü okunamadı: "${label}"`)
  return `${m[3]}-${String(month).padStart(2, '0')}-${m[1].padStart(2, '0')}`
}

/** "ordu-manzara.jpg" -> "Ordu manzara" (fallback alt text for files without curated text). */
export const altFromFilename = (filename: string): string => {
  const base = path.parse(filename).name.replace(/[-_]+/g, ' ').trim()
  return base.charAt(0).toLocaleUpperCase('tr') + base.slice(1)
}

const categoryFor = (filename: string): 'food' | 'scenic' | 'poster' | 'event' | 'other' => {
  if (filename.startsWith('poster-ordulular-boztepe')) return 'scenic'
  if (filename.startsWith('food-')) return 'food'
  if (filename.startsWith('poster-')) return 'poster'
  if (filename.startsWith('event-')) return 'event'
  return 'other'
}

/** Curated Turkish alt texts for images that have no gallery/news/competition text. */
export const CURATED_ALT: Record<string, string> = {
  'event-chef-officials-spread.jpeg': 'Protokol üyeleri ve bir şef, meze ve zeytinyağlı yemeklerle dolu büfeyi inceliyor',
  'event-chef-team.jpeg': 'Altı aşçı, yöresel yemeklerle dolu masaların önünde birlikte poz veriyor',
  'event-festival-backdrop.jpeg': 'Yedaş Ordu Gastronomi Festivali tanıtım afişi ve karşılama bannerları',
  'event-governor-podium.jpeg': 'Vali, basın mikrofonlarının bulunduğu kürsüde konuşma yapıyor',
  'event-group-photo.jpeg': 'Şefler, davetliler ve protokol üyeleri festival afişinin önünde toplu fotoğraf çektiriyor',
  'event-launch-podium-wide.jpeg': 'Tanıtım toplantısında vali kürsüden konuşuyor, salondaki davetliler dinliyor',
  'event-meze-table-scale.jpeg': 'Protokol üyeleri ve şefler, onlarca çeşit yöresel mezenin dizildiği masayı geziyor',
  'poster-festival-2026.jpeg': 'Yedaş Ordu Gastronomi Festivali afişi: 30 Temmuz 2026, Tayfun Gürsoy Parkı Etkinlik Alanı',
  'poster-stant-basvuru-banner.jpeg': 'Stant başvuruları başladı: son başvuru tarihi 17 Temmuz 2026 duyuru görseli',
}

const mediaText = (filename: string): { alt: string; caption?: string } => {
  const g = gallery.find((x) => path.basename(x.image) === filename)
  if (g) return { alt: g.caption, caption: g.caption }
  if (filename === 'poster-yemek-yarismasi.jpeg') return { alt: yarisma.poster.alt }
  const n = newsData.find((x) => x.image && path.basename(x.image.src) === filename)
  if (n?.image) return { alt: n.image.alt }
  const curated = CURATED_ALT[filename]
  return { alt: curated ?? altFromFilename(filename) }
}

const DOCUMENTS: { file: string; title: string }[] = [
  { file: 'yarisma-sartnamesi.pdf', title: 'Yarışma Şartnamesi' },
  { file: 'yarisma-basvuru-formu.pdf', title: 'Yarışma Başvuru Formu' },
  { file: 'stant-basvuru-formu.pdf', title: 'Stant Başvuru Formu' },
]

const external = (url: string, label: string) => ({ type: 'external', url, label })
const internal = (relationTo: 'pages' | 'events' | 'news', value: Id, label: string) => ({
  type: 'internal',
  reference: { relationTo, value },
  label,
})

const DEFAULT_SITE_NAME = 'GastroOrdu' // the field's defaultValue, so it alone does not mean "edited"

/** Create-only rule: any editor-entered value means the global is already in use and must not be overwritten. */
export const isSettingsEmpty = (s: {
  siteName?: string | null
  logo?: unknown
  menu?: unknown[] | null
  footer?: { quickLinks?: unknown[] | null } | null
  sponsors?: unknown[] | null
  contact?: Record<string, unknown> | null
  socials?: unknown[] | null
}): boolean =>
  !(
    (s.siteName && s.siteName !== DEFAULT_SITE_NAME) ||
    s.logo ||
    s.menu?.length ||
    s.footer?.quickLinks?.length ||
    s.sponsors?.length ||
    s.socials?.length ||
    (s.contact && Object.values(s.contact).some(Boolean))
  )

/**
 * Create-only migration of the former static content into Payload.
 * Every document is looked up by a natural key and skipped when present — never updated.
 */
export async function seed(payload: Payload, opts: SeedOptions = {}): Promise<SeedReport> {
  const assetsDir = opts.assetsDir ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'assets')
  const logoPath = opts.logoPath ?? path.resolve(process.cwd(), 'public', 'logo.png')
  const report: SeedReport = { created: {}, skipped: {} }
  const bump = (kind: 'created' | 'skipped', collection: string) => {
    report[kind][collection] = (report[kind][collection] ?? 0) + 1
  }
  // Make sure every collection shows up in the report, even with zero counts.
  for (const c of ['media', 'documents', 'gi-products', 'events', 'news', 'announcements', 'pages', 'site-settings']) {
    report.created[c] = 0
    report.skipped[c] = 0
  }

  const findId = async (collection: CollectionSlug, field: string, value: string): Promise<Id | null> => {
    const res = await payload.find({
      collection,
      where: { [field]: { equals: value } },
      limit: 1,
      depth: 0,
      pagination: false,
      draft: true,
      context: noRevalidate(),
    })
    return res.docs[0]?.id ?? null
  }

  /** Create unless one with the same natural key exists. Returns the id either way. */
  const ensure = async (
    collection: CollectionSlug,
    key: { field: string; value: string },
    data: Json,
    file?: { filePath: string },
  ): Promise<Id> => {
    const existing = await findId(collection, key.field, key.value)
    if (existing !== null) {
      bump('skipped', collection)
      return existing
    }
    const doc = await payload.create({
      collection,
      data: data as never,
      ...(file ?? {}),
      context: noRevalidate(),
    })
    bump('created', collection)
    return doc.id
  }

  const published = { _status: 'published' } as const

  // --- media ---------------------------------------------------------------
  const imageDir = path.join(assetsDir, 'images')
  const imageFiles = (await readdir(imageDir)).filter((f) => /\.(jpe?g|png|webp)$/i.test(f)).sort()
  const media: Record<string, Id> = {}
  for (const file of imageFiles) {
    const { alt, caption } = mediaText(file)
    media[file] = await ensure(
      'media',
      { field: 'filename', value: file },
      { alt, ...(caption ? { caption } : {}), category: categoryFor(file) },
      { filePath: path.join(imageDir, file) },
    )
  }
  const logoFile = path.basename(logoPath)
  const logoId = await ensure(
    'media',
    { field: 'filename', value: logoFile },
    { alt: 'Gastro Ordu festivali logosu', category: 'other' },
    { filePath: logoPath },
  )
  const img = (file: string): Id => {
    const id = media[file]
    if (id === undefined) throw new Error(`Seed görseli bulunamadı: ${file}`)
    return id
  }

  // --- documents -----------------------------------------------------------
  const docs: Record<string, Id> = {}
  for (const d of DOCUMENTS) {
    docs[d.file] = await ensure(
      'documents',
      { field: 'title', value: d.title },
      { title: d.title },
      { filePath: path.join(assetsDir, 'docs', d.file) },
    )
  }

  // --- gi-products -----------------------------------------------------------
  for (const [order, p] of giProducts.entries()) {
    await ensure(
      'gi-products',
      { field: 'name', value: p.name },
      {
        name: p.name,
        ...(p.tescilNo ? { tescilNo: p.tescilNo } : {}),
        type: p.type,
        status: p.status,
        group: p.group,
        order,
        ...published,
      },
    )
  }

  // --- event ---------------------------------------------------------------
  const [startRaw, endRaw] = festival.dateRange.split('/')
  const eventLayout = [
    {
      blockType: 'richText',
      width: 'narrow',
      content: lexicalRoot([
        paragraph(festival.purpose),
        paragraph(
          `Ordu Gastronomi Festivali; yörenin verimli toprağında yetişen ürünleri, asırlık mutfak kültürünü ve üretici emeğini görünür kılmak için ${festival.venue}'nda kapılarını açıyor. Fındığın başkentinden yükselen lezzetler; şefler, üreticiler, kooperatifler ve yerel paydaşlarla buluşuyor.`,
        ),
        paragraph(
          "İki gün boyunca atölyeler, söyleşiler, yarışmalar ve konserlerle Ordu'nun gastronomi mirasını ulusal ve uluslararası platformlara taşıyoruz. Bu yalnızca bir lezzet şöleni değil; aynı zamanda bir kültür buluşmasıdır.",
        ),
      ]),
    },
    {
      blockType: 'stats',
      items: [
        { value: '2', label: 'Gün' },
        { value: '50+', label: 'Stant & Üretici' },
        { value: '100+', label: 'Yöresel Lezzet' },
        { value: '7', label: 'Katılımcı Grubu' },
      ],
    },
    {
      blockType: 'cardGrid',
      style: 'numbered',
      title: 'İki gün, sayısız deneyim',
      cards: [
        ["Şef Workshop'ları", 'Yerli ve yabancı şeflerle canlı mutfak atölyeleri.'],
        ['Yöresel Lezzet Sokağı', 'Ordu mutfağının tüm renklerinin sergilendiği sokak.'],
        ['Local Chef Yarışması', 'Yörenin şeflerinin kıyasıya yarıştığı sahne.'],
        ['Açık Hava Konserleri', 'İki gece boyunca ana sahnede müzik dolu anlar.'],
        ['Söyleşi & Paneller', 'Gastronomi, sürdürülebilirlik ve kültür üzerine sohbetler.'],
        ['Üretici Pazarı', 'Kooperatif ve üreticilerin doğrudan satış stantları.'],
        ['Fındık Atölyeleri', "Ordu fındığının topraktan sofraya yolculuğu."],
        ['Çocuk Köyü', 'Miniklere özel oyun, atölye ve gösteri alanı.'],
        ['Karadeniz Kültür Sahnesi', 'Halk oyunları, türküler ve yöresel gösteriler.'],
      ].map(([title, text]) => ({ title, text })),
    },
    {
      blockType: 'competition',
      anchor: 'yarisma',
      title: yarisma.title,
      motto: yarisma.motto,
      dateLabel: yarisma.dateLabel,
      time: yarisma.time,
      venue: yarisma.venue,
      resultsLabel: yarisma.resultsLabel,
      poster: img('poster-yemek-yarismasi.jpeg'),
      application: {
        dateLabel: yarisma.application.dateLabel,
        deadlineLabel: yarisma.application.deadlineLabel,
        deadline: yarisma.application.deadline,
        place: yarisma.application.place,
        phone: yarisma.application.phone,
        officialSource: yarisma.application.officialSource,
        note: yarisma.application.note,
      },
      categories: yarisma.categories.map((text) => ({ text })),
      prizes: yarisma.prizes,
      rules: yarisma.rules.map((text) => ({ text })),
      downloads: [docs['yarisma-sartnamesi.pdf'], docs['yarisma-basvuru-formu.pdf']],
    },
    { blockType: 'gallery', title: 'Festivalden Kareler', source: 'category', category: 'event', limit: 12 },
    { blockType: 'documentList', title: 'Belgeler', documents: DOCUMENTS.map((d) => docs[d.file]) },
  ]
  const eventId = await ensure(
    'events',
    { field: 'slug', value: EVENT_SLUG },
    {
      title: festival.name,
      slug: EVENT_SLUG,
      startDate: dayOnly(startRaw),
      endDate: dayOnly(endRaw),
      venue: festival.venue,
      address: festival.address,
      motto: festival.motto,
      summary: festival.purpose,
      coverImage: img('poster-festival-2026-wide.jpeg'),
      featured: true,
      program: program.map((p) => ({ date: dayOnly(parseDayLabel(p.day)), time: p.time, title: p.title, description: p.description })),
      layout: eventLayout,
      ...published,
    },
  )

  // --- news ----------------------------------------------------------------
  const ctaFor = (href: string, label: string) => {
    // Old static routes: /program and /yarisma were sections of the festival; they now live on the event page.
    if (href === '/program') return external(`${EVENT_PATH}#program`, label)
    if (href === '/yarisma') return external(`${EVENT_PATH}#yarisma`, label)
    return external(href, label)
  }
  const newsIds: Record<string, Id> = {}
  for (const n of newsData) {
    const body: LexicalNode[] = n.body.map((b) => (b.type === 'p' ? paragraph(b.text) : bulletList(b.items)))
    const attachmentFile = n.attachment ? path.basename(n.attachment.href) : undefined
    newsIds[n.slug] = await ensure(
      'news',
      { field: 'slug', value: n.slug },
      {
        title: n.title,
        slug: n.slug,
        date: dayOnly(n.date),
        summary: n.summary,
        ...(n.image ? { coverImage: img(path.basename(n.image.src)) } : {}),
        body: lexicalRoot(body),
        ...(n.cta ? { cta: ctaFor(n.cta.href, n.cta.label) } : {}),
        ...(attachmentFile ? { attachment: docs[attachmentFile] } : {}),
        relatedEvent: eventId,
        ...published,
      },
    )
  }

  // --- announcements ---------------------------------------------------------
  for (const a of announcementData) {
    const slug = a.href.startsWith('/haberler/') ? a.href.slice('/haberler/'.length) : undefined
    const link =
      slug && newsIds[slug] !== undefined
        ? internal('news', newsIds[slug], a.linkLabel)
        : external(a.href === '/yarisma' ? `${EVENT_PATH}#yarisma` : a.href, a.linkLabel)
    await ensure(
      'announcements',
      { field: 'title', value: a.title },
      {
        title: a.title,
        endedTitle: a.endedTitle,
        deadline: a.deadline,
        deadlineLabel: a.deadlineLabel,
        link,
        relatedEvent: eventId,
        ...published,
      },
    )
  }

  // --- pages ---------------------------------------------------------------
  const lezzetlerId = await ensure(
    'pages',
    { field: 'slug', value: 'lezzetler' },
    {
      title: 'Lezzetler',
      slug: 'lezzetler',
      layout: [
        {
          blockType: 'giProducts',
          title: 'Coğrafi İşaretli Ürünler',
          intro: "Ordu'nun tescilli ve başvuru aşamasındaki coğrafi işaretli ürünleri.",
        },
        { blockType: 'gallery', title: 'Lezzetler Galerisi', source: 'category', category: 'food', limit: 24 },
      ],
      ...published,
    },
  )
  const iletisimId = await ensure(
    'pages',
    { field: 'slug', value: 'iletisim' },
    {
      title: 'İletişim',
      slug: 'iletisim',
      layout: [{ blockType: 'contactMap', title: 'Bize Ulaşın', showContact: true }],
      ...published,
    },
  )
  const homeId = await ensure(
    'pages',
    { field: 'slug', value: 'home' },
    {
      title: 'Anasayfa',
      slug: 'home',
      layout: [
        {
          blockType: 'hero',
          variant: 'split',
          eyebrow: 'YEDAŞ SUNAR · ORDU İL KÜLTÜR VE TURİZM MÜDÜRLÜĞÜ',
          title: 'ORDU\nGASTRONOMİ',
          scriptTitle: 'Festivali',
          text: "Ordu'nun bereketli doğasını köklü kültürel mirasıyla buluşturan eşsiz lezzetleri tanıtmak ve bu mirası gelecek nesillere aktarmak için buluşuyoruz.",
          media: img('poster-ordulular-boztepe.jpeg'),
          badge: { line1: '30–31', line2: 'TEMMUZ', line3: '2026' },
          buttons: [{ link: external('/etkinlikler', 'Etkinlikleri İncele') }],
        },
        { blockType: 'announcements', mode: 'active' },
        { blockType: 'eventsList', title: 'Yaklaşan Etkinlikler', mode: 'upcoming', limit: 6 },
        {
          blockType: 'imageText',
          eyebrow: 'FESTİVAL HAKKINDA',
          title: "Karadeniz'in bereketi, bir araya geliyor",
          content: lexicalRoot([
            paragraph(
              `Ordu Gastronomi Festivali; yörenin verimli toprağında yetişen ürünleri, asırlık mutfak kültürünü ve üretici emeğini görünür kılmak için ${festival.venue}'nda kapılarını açıyor. İki gün boyunca atölyeler, söyleşiler, yarışmalar ve konserlerle Ordu'nun gastronomi mirasını kutluyoruz.`,
            ),
          ]),
          image: img('food-grand-spread.jpeg'),
          imagePosition: 'right',
          link: internal('events', eventId, 'Festivali Keşfet'),
          background: 'sand',
        },
        {
          blockType: 'cardGrid',
          style: 'image',
          eyebrow: 'TESCİLLİ & YÖRESEL LEZZETLER',
          title: "Ordu'nun sofrası",
          intro: 'Fındıktan hamsiye, mıhlamadan karalahanaya; festivalde tadabileceğiniz lezzetlerden bir seçki.',
          cards: flavors.slice(0, 4).map((f) => ({
            title: f.name,
            text: f.desc,
            tag: f.tag,
            image: img(path.basename(f.image)),
          })),
          footerLink: internal('pages', lezzetlerId, 'Tüm Lezzetler'),
        },
        { blockType: 'newsList', title: 'Haberler', limit: 3, showMoreLink: true },
      ],
      ...published,
    },
  )

  // --- site settings (global: seeded only while still empty) ----------------------
  const current = await payload.findGlobal({ slug: 'site-settings', depth: 0, draft: true })
  const settingsEmpty = isSettingsEmpty(current)
  if (settingsEmpty) {
    await payload.updateGlobal({
      slug: 'site-settings',
      draft: false,
      context: noRevalidate(),
      data: {
        siteName: 'GastroOrdu',
        logo: logoId,
        menu: [
          { link: internal('pages', homeId, 'Anasayfa') },
          { link: external('/etkinlikler', 'Etkinlikler') },
          { link: internal('pages', lezzetlerId, 'Lezzetler') },
          { link: external('/haberler', 'Haberler') },
          { link: internal('pages', iletisimId, 'İletişim') },
        ],
        footer: {
          about: `Ordu'nun bereketli doğasını köklü kültürel mirasıyla buluşturan eşsiz lezzetleri tanıtmak için ${festival.dateLabel}'da ${festival.venue}'nda buluşuyoruz.`,
          quickLinks: [
            { link: internal('pages', homeId, 'Anasayfa') },
            { link: internal('events', eventId, 'Festival Hakkında') },
            { link: external(`${EVENT_PATH}#program`, 'Program') },
            { link: external(`${EVENT_PATH}#yarisma`, 'Yarışma') },
            { link: internal('pages', lezzetlerId, 'Lezzetler') },
            { link: external('/haberler', 'Haberler') },
          ],
        },
        contact: { address: festival.address, phone: festival.phone, email: festival.email, web: festival.web },
        socials: [{ platform: 'instagram', url: festival.instagram }],
        sponsors: sponsors.map((s) => ({ tier: s.tier, names: s.names })),
        _status: 'published',
      } as never,
    })
    bump('created', 'site-settings')
  } else {
    bump('skipped', 'site-settings')
  }

  return report
}

export const formatReport = (report: SeedReport): string => {
  const rows = Object.keys({ ...report.created, ...report.skipped })
  const width = Math.max(...rows.map((r) => r.length), 10)
  const line = (a: string, b: string, c: string) => `${a.padEnd(width)}  ${b.padStart(7)}  ${c.padStart(7)}`
  return [
    line('collection', 'created', 'skipped'),
    line('-'.repeat(width), '-------', '-------'),
    ...rows.map((r) => line(r, String(report.created[r] ?? 0), String(report.skipped[r] ?? 0))),
  ].join('\n')
}
