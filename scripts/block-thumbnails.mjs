/**
 * Regenerates the block-picker thumbnails in public/admin/blocks/<slug>.webp (480x320).
 *
 * Needs a running dev/prod server with seeded content and system Chrome.
 *   THUMBS_EMAIL=<admin email> THUMBS_PASSWORD=<admin password> npm run thumbnails [-- http://localhost:3002]
 *   or: THUMBS_CREDS=<path to JSON with {"email","password"}> npm run thumbnails
 * The base URL defaults to http://localhost:3002.
 *
 * It creates a temporary published page `onizleme-bloklari` holding one instance of every block
 * (reusing seeded media, events and documents), screenshots each block's <section> at 1440px wide,
 * and always deletes the page again (also on failure).
 */
import fs from 'node:fs'
import path from 'node:path'
import { chromium } from 'playwright'
import sharp from 'sharp'

const BASE = (process.argv[2] ?? 'http://localhost:3002').replace(/\/$/, '')
const SLUG = 'onizleme-bloklari'
const OUT = path.join(process.cwd(), 'public', 'admin', 'blocks')

const creds = process.env.THUMBS_CREDS
  ? JSON.parse(fs.readFileSync(process.env.THUMBS_CREDS, 'utf8'))
  : { email: process.env.THUMBS_EMAIL, password: process.env.THUMBS_PASSWORD }
if (!creds.email || !creds.password) throw new Error('Set THUMBS_EMAIL and THUMBS_PASSWORD (or THUMBS_CREDS).')

let token = ''
const api = async (method, url, body) => {
  const res = await fetch(`${BASE}/api${url}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `JWT ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!res.ok) throw new Error(`${method} ${url} -> ${res.status} ${(await res.text()).slice(0, 300)}`)
  return res.json()
}

const text = (value) => ({ type: 'text', version: 1, text: value, format: 0, detail: 0, mode: 'normal', style: '' })
const paragraph = (value) => ({ type: 'paragraph', version: 1, format: '', indent: 0, direction: 'ltr', textFormat: 0, children: [text(value)] })
const lexical = (...ps) => ({ root: { type: 'root', version: 1, format: '', indent: 0, direction: 'ltr', children: ps.map(paragraph) } })
const kebab = (s) => s.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)
const external = (url, label) => ({ type: 'external', url, label })

const buildBlocks = ({ images, event, documents, announcements }) => {
  const [a, b, c, d, e, f] = images
  const lorem = 'Ordu Gastronomi Festivali; yörenin ürünlerini, asırlık mutfak kültürünü ve üretici emeğini görünür kılmak için kapılarını açıyor.'
  return [
    { blockType: 'hero', variant: 'split', eyebrow: 'ORDU GASTRONOMİ', title: 'ORDU\nGASTRONOMİ', scriptTitle: 'Festivali', text: lorem, media: a, badge: { line1: '30–31', line2: 'TEMMUZ', line3: '2026' }, buttons: [{ link: external('/etkinlikler', 'Etkinlikleri İncele') }] },
    { blockType: 'richText', width: 'narrow', content: lexical(lorem, lorem) },
    { blockType: 'imageText', eyebrow: 'FESTİVAL HAKKINDA', title: "Karadeniz'in bereketi", content: lexical(lorem), image: b, imagePosition: 'right', background: 'sand' },
    { blockType: 'stats', items: [{ value: '2', label: 'Gün' }, { value: '50+', label: 'Stant' }, { value: '100+', label: 'Lezzet' }, { value: '7', label: 'Grup' }] },
    { blockType: 'cardGrid', style: 'image', title: "Ordu'nun sofrası", cards: [a, b, c, d].map((image, i) => ({ title: `Lezzet ${i + 1}`, text: 'Yöresel bir tat.', image })) },
    { blockType: 'gallery', title: 'Galeri', source: 'selected', images: images.slice(0, 6) },
    { blockType: 'collage', title: 'Festivalde Neler Var?', images: [c, d, e, f, a], labels: [{ label: 'Atölyeler' }, { label: 'Konserler' }] },
    { blockType: 'video', title: 'Tanıtım', source: 'link', url: 'https://www.youtube.com/watch?v=aqz-KE-bpKQ' },
    { blockType: 'cta', title: 'Siz de katılın', text: 'Festivalde buluşalım.', button: external('/etkinlikler', 'Programa Bakın'), background: 'navy' },
    { blockType: 'eventsList', title: 'Yaklaşan Etkinlikler', mode: 'all', limit: 6 },
    { blockType: 'newsList', title: 'Haberler', limit: 3, showMoreLink: true },
    { blockType: 'announcements', mode: 'selected', items: announcements },
    { blockType: 'program', title: 'Program', ...(event ? { event } : {}) },
    { blockType: 'giProducts', title: 'Coğrafi işaretli ürünler' },
    { blockType: 'competition', title: 'Yemek Yarışması', motto: 'Lezzet sahneye çıkıyor', dateLabel: '30 Temmuz', venue: 'Festival alanı', poster: d, categories: [{ text: 'Ana yemek' }, { text: 'Tatlı' }], prizes: [{ rank: 'Birinci', prize: '15.000 ₺' }], rules: [{ text: 'Başvurular önceden yapılır.' }] },
    { blockType: 'documentList', title: 'Belgeler', documents },
    { blockType: 'contactMap', title: 'Bize Ulaşın', showContact: true, mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d48000!2d37.88!3d40.98!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2sOrdu!5e0!3m2!1str!2str!4v1' },
  ]
}

const login = await api('POST', '/users/login', creds)
token = login.token
const imagesRes = await api('GET', '/media?limit=12&depth=0&where[mimeType][like]=image/')
const images = imagesRes.docs.map((m) => m.id)
if (images.length < 6) throw new Error('Need at least 6 seeded images.')
const event = (await api('GET', '/events?limit=1&depth=0&sort=-startDate')).docs[0]?.id
const announcements = (await api('GET', '/announcements?limit=2&depth=0')).docs.map((a) => a.id)
const documents = (await api('GET', '/documents?limit=4&depth=0')).docs.map((d) => d.id)

const redirectsBefore = (await api('GET', '/redirects?limit=1&depth=0')).totalDocs
const stale = (await api('GET', `/pages?where[slug][equals]=${SLUG}&limit=5&depth=0`)).docs
for (const p of stale) await api('DELETE', `/pages/${p.id}`)

/** Colour of the block's own bottom edge, used to pad blocks shorter than the 3:2 frame. */
const bottomColor = async (shot, width, height) => {
  const { data } = await sharp(shot).extract({ left: 2, top: height - 2, width: 1, height: 1 }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  return { r: data[0], g: data[1], b: data[2] }
}

let pageId
let browser
try {
  const blocks = buildBlocks({ images, event, documents, announcements }).map((blk) => ({ ...blk, anchor: `onizleme-${kebab(blk.blockType)}` }))
  const created = await api('POST', '/pages', { title: 'Önizleme blokları', slug: SLUG, _status: 'published', layout: blocks })
  pageId = created.doc.id

  fs.mkdirSync(OUT, { recursive: true })
  browser = await chromium.launch({ channel: 'chrome' })
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })
  await page.goto(`${BASE}/${SLUG}`, { waitUntil: 'networkidle' })

  // Keep the fixed site header and sticky bottom bar and the Next dev-tools badge out of the shots.
  await page.addStyleTag({ content: 'header, .z-\\[80\\], .z-\\[90\\], nextjs-portal, [data-nextjs-toast] { display: none !important; }' })

  for (const blk of blocks) {
    const slug = blk.blockType
    const section = page.locator(`section#onizleme-${kebab(slug)}`)
    await section.scrollIntoViewIfNeeded()
    // Wait for lazy images, the blur-up fade and hydration before the shot.
    await page.waitForFunction(
      (sel) => [...document.querySelectorAll(`${sel} img`)].every((i) => i.complete),
      `section#onizleme-${kebab(slug)}`,
      { timeout: 15000 },
    ).catch(() => {})
    await page.waitForTimeout(1200)
    // Fit the shot to the 3:2 thumbnail ratio: crop tall blocks to their top; pad medium ones
    // with their own bottom-edge colour.
    let shot = await section.screenshot()
    let { width, height } = await sharp(shot).metadata()
    const targetH = Math.round((width * 2) / 3)
    let framed
    if (height >= targetH) {
      framed = sharp(shot).extract({ left: 0, top: 0, width, height: targetH })
    } else if (height >= targetH / 2) {
      framed = sharp(shot).extend({ bottom: targetH - height, background: await bottomColor(shot, width, height) })
    } else {
      // A thin strip (stats, announcements) would be mostly padding: shoot it at phone
      // width so its items stack, trim the empty margins and centre it in its own colour.
      await page.setViewportSize({ width: 520, height: 900 })
      await section.scrollIntoViewIfNeeded()
      await page.waitForTimeout(800)
      shot = await section.screenshot()
      await page.setViewportSize({ width: 1440, height: 900 })
      ;({ width, height } = await sharp(shot).metadata())
      const background = await bottomColor(shot, width, height)
      const trimmed = await sharp(shot).trim({ threshold: 12 }).toBuffer()
      const t = await sharp(trimmed).metadata()
      const margin = Math.round(Math.max(t.width, t.height) * 0.12)
      const frameW = Math.max(t.width + 2 * margin, Math.round(((t.height + 2 * margin) * 3) / 2))
      const frameH = Math.round((frameW * 2) / 3)
      const left = Math.floor((frameW - t.width) / 2)
      const top = Math.floor((frameH - t.height) / 2)
      framed = sharp(trimmed).extend({ left, right: frameW - t.width - left, top, bottom: frameH - t.height - top, background })
    }
    const file = path.join(OUT, `${slug}.webp`)
    await sharp(await framed.toBuffer()).resize(480, 320).webp({ quality: 70 }).toFile(file)
    console.log(`${slug}.webp ${(fs.statSync(file).size / 1024).toFixed(1)} KB`)
  }
} finally {
  await browser?.close()
  if (pageId) await api('DELETE', `/pages/${pageId}`).catch((err) => console.error('Temp page cleanup failed:', err.message))
  const after = (await api('GET', '/redirects?limit=1&depth=0')).totalDocs
  console.log(`redirects before=${redirectsBefore} after=${after}`)
}
