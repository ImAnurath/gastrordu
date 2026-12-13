import { beforeEach, describe, expect, it, vi } from 'vitest'

const { revalidatePath, findOne } = vi.hoisted(() => ({ revalidatePath: vi.fn(), findOne: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath }))

import { pathsFor, revalidateCollection, revalidateGlobal } from '../revalidate'

type AnyArgs = Record<string, unknown>
const req = { payload: { db: { findOne } } }
const callChange = (collection: string, args: AnyArgs) =>
  (revalidateCollection(collection).afterChange as unknown as (a: AnyArgs) => Promise<unknown>)({
    context: {},
    req,
    ...args,
  })
type Row = { id: number; slug?: string; _status: 'draft' | 'published' }
/** The public rows by id; a draft saved next to a live document leaves its row alone. */
const rows = new Map<number, Row>()
/** One write through both hooks, as Payload runs them. `previousDoc` is the latest version, maybe a draft. */
const write = async (
  collection: string,
  { doc, previousDoc, draft = false, context = {} }: { doc: Row; previousDoc?: Row; draft?: boolean; context?: AnyArgs },
) => {
  const hooks = revalidateCollection(collection)
  const before = hooks.beforeChange as unknown as (a: AnyArgs) => Promise<unknown>
  const args = { collection: { slug: collection }, context, req, operation: previousDoc ? 'update' : 'create' }
  await before({ ...args, data: doc, originalDoc: previousDoc })
  if (!draft) rows.set(doc.id, doc)
  await callChange(collection, { ...args, doc, previousDoc })
}
const callDelete = (collection: string, args: AnyArgs) =>
  (revalidateCollection(collection).afterDelete as unknown as (a: AnyArgs) => unknown)({ context: {}, ...args })

describe('pathsFor', () => {
  it('pages: home maps to /', () => {
    expect(pathsFor('pages', { slug: 'home' })).toEqual(['/'])
  })
  it('pages: other slugs map to /<slug>', () => {
    expect(pathsFor('pages', { slug: 'lezzetler' })).toEqual(['/lezzetler'])
  })
  it('events: home, archive and detail', () => {
    expect(pathsFor('events', { slug: 'yaz-senligi' })).toEqual(['/', '/etkinlikler', '/etkinlikler/yaz-senligi'])
  })
  it('news: home, list and detail', () => {
    expect(pathsFor('news', { slug: 'yeni-haber' })).toEqual(['/', '/haberler', '/haberler/yeni-haber'])
  })
  it.each(['announcements', 'gi-products', 'media', 'documents'])('%s: every page that can host blocks', (c) => {
    expect(pathsFor(c, {})).toEqual(['/', '/[slug]', '/etkinlikler/[slug]'])
  })
  it('unknown collections and slug-less docs produce nothing', () => {
    expect(pathsFor('users', { slug: 'x' })).toEqual([])
    expect(pathsFor('pages', {})).toEqual([])
  })
})

describe('revalidateCollection', () => {
  beforeEach(() => {
    revalidatePath.mockReset()
    rows.clear()
    findOne.mockReset()
    findOne.mockImplementation(async ({ where }: { where: { id: { equals: number } } }) => rows.get(where.id.equals) ?? null)
  })

  it('revalidates the literal paths of a published page', async () => {
    await callChange('pages', { doc: { slug: 'lezzetler', _status: 'published' }, previousDoc: { slug: 'lezzetler', _status: 'published' } })
    expect(revalidatePath).toHaveBeenCalledWith('/lezzetler')
  })

  // Menu / quick-link labels fall back to the referenced doc's title, and the
  // header + footer live in the root layout of every page.
  it.each(['pages', 'events', 'news'])('%s: any published change also revalidates the root layout (menu labels)', async (c) => {
    await callChange(c, { doc: { slug: 'x', _status: 'published' }, previousDoc: { slug: 'x', _status: 'published' } })
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it.each(['pages', 'events', 'news'])('%s: creation (no previous doc) also revalidates the root layout', async (c) => {
    await callChange(c, { doc: { slug: 'yeni', _status: 'published' }, previousDoc: undefined })
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it('a draft save of a never-published doc still does not touch the layout', async () => {
    await callChange('events', { doc: { slug: 'x', _status: 'draft' }, previousDoc: undefined })
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  it('also revalidates the last published slug (and every page, for links) when the slug changed', async () => {
    rows.set(1, { id: 1, slug: 'eski', _status: 'published' })
    await write('pages', { doc: { id: 1, slug: 'yeni', _status: 'published' }, previousDoc: { id: 1, slug: 'eski', _status: 'published' } })
    expect(findOne).toHaveBeenCalledWith(expect.objectContaining({ collection: 'pages', req }))
    expect(revalidatePath).toHaveBeenCalledWith('/yeni')
    expect(revalidatePath).toHaveBeenCalledWith('/eski')
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  // previousDoc is the latest version, which may be a draft with the new slug already.
  it('compares against the live slug, not a draft previousDoc', async () => {
    rows.set(1, { id: 1, slug: 'eski', _status: 'published' })
    await write('events', { doc: { id: 1, slug: 'yeni', _status: 'published' }, previousDoc: { id: 1, slug: 'yeni', _status: 'draft' } })
    expect(revalidatePath).toHaveBeenCalledWith('/etkinlikler/eski')
  })

  it('skips draft saves of a never-published doc', async () => {
    const taslak: Row = { id: 1, slug: 'taslak', _status: 'draft' }
    await write('pages', { doc: taslak })
    await write('pages', { doc: taslak, previousDoc: taslak, draft: true })
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  it.each(['pages', 'events', 'news', 'announcements', 'gi-products'])('%s: unpublishing a live doc refreshes the site', async (c) => {
    const live: Row = { id: 1, slug: 'x', _status: 'published' }
    rows.set(1, live)
    await write(c, { doc: { ...live, _status: 'draft' }, previousDoc: live })
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  // previousDoc is the saved draft here, so it says nothing about the live page.
  it.each(['pages', 'events', 'news', 'announcements', 'gi-products'])('%s: live, then a draft, then unpublish refreshes the site', async (c) => {
    const live: Row = { id: 1, slug: 'x', _status: 'published' }
    const draft: Row = { ...live, _status: 'draft' }
    rows.set(1, live)
    await write(c, { doc: draft, previousDoc: live, draft: true })
    expect(revalidatePath).not.toHaveBeenCalled() // the live page did not change
    await write(c, { doc: draft, previousDoc: draft })
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it('unpublishing after a draft changed the slug refreshes the address that was live', async () => {
    const draft: Row = { id: 1, slug: 'yeni', _status: 'draft' }
    rows.set(1, { id: 1, slug: 'eski', _status: 'published' })
    await write('news', { doc: draft, previousDoc: draft })
    expect(revalidatePath).toHaveBeenCalledWith('/haberler/eski')
    expect(revalidatePath).toHaveBeenCalledWith('/arama-indeks.json')
    expect(revalidatePath).toHaveBeenCalledWith('/sitemap.xml')
  })

  // Payload runs a bulk update side by side, with one context for every document.
  it('bulk unpublish: each document is judged on its own', async () => {
    const context = {}
    const one: Row = { id: 1, slug: 'yayinda', _status: 'draft' }
    const two: Row = { id: 2, slug: 'hic-yayinlanmadi', _status: 'draft' }
    rows.set(1, { ...one, _status: 'published' })
    rows.set(2, two)
    await Promise.all([
      write('news', { doc: one, previousDoc: one, context }),
      write('news', { doc: two, previousDoc: two, context }),
    ])
    expect(revalidatePath).toHaveBeenCalledWith('/haberler/yayinda')
    expect(revalidatePath).not.toHaveBeenCalledWith('/haberler/hic-yayinlanmadi')
  })

  it('skips everything when context.disableRevalidate is set (seed)', async () => {
    await callChange('pages', {
      doc: { slug: 'home', _status: 'published' },
      previousDoc: {},
      context: { disableRevalidate: true },
    })
    callDelete('news', { doc: { slug: 'x' }, context: { disableRevalidate: true } })
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  it('block-data collections revalidate all pages with layout type, using route-file patterns', async () => {
    await callChange('media', { doc: { id: 1 }, previousDoc: {} })
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
    expect(revalidatePath).toHaveBeenCalledWith('/(site)/[slug]', 'layout')
    expect(revalidatePath).toHaveBeenCalledWith('/(site)/etkinlikler/[slug]', 'layout')
  })

  it('events also refresh pages that can host event list / program blocks', async () => {
    await callChange('events', { doc: { slug: 'e', _status: 'published' }, previousDoc: { slug: 'e', _status: 'published' } })
    expect(revalidatePath).toHaveBeenCalledWith('/etkinlikler/e')
    expect(revalidatePath).toHaveBeenCalledWith('/(site)/[slug]', 'layout')
    expect(revalidatePath).toHaveBeenCalledWith('/(site)/etkinlikler/[slug]', 'layout')
  })

  it.each(['events', 'news'])('%s: publishing revalidates the search index', async (c) => {
    await callChange(c, { doc: { slug: 'x', _status: 'published' }, previousDoc: { slug: 'x', _status: 'published' } })
    expect(revalidatePath).toHaveBeenCalledWith('/arama-indeks.json')
  })

  it('unpublishing a news item revalidates the search index', async () => {
    const live: Row = { id: 1, slug: 'x', _status: 'published' }
    rows.set(1, live)
    await write('news', { doc: { ...live, _status: 'draft' }, previousDoc: live })
    expect(revalidatePath).toHaveBeenCalledWith('/arama-indeks.json')
  })

  it('pages never touch the search index', async () => {
    await callChange('pages', { doc: { slug: 'x', _status: 'published' }, previousDoc: { slug: 'x', _status: 'published' } })
    expect(revalidatePath).not.toHaveBeenCalledWith('/arama-indeks.json')
  })

  it.each(['events', 'news'])('%s: deleting revalidates the search index', (c) => {
    callDelete(c, { doc: { slug: 'x' } })
    expect(revalidatePath).toHaveBeenCalledWith('/arama-indeks.json')
  })

  it('afterDelete revalidates the deleted doc paths and every page (dangling links)', () => {
    callDelete('news', { doc: { slug: 'silinen' } })
    expect(revalidatePath).toHaveBeenCalledWith('/haberler/silinen')
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it('never throws when called outside a Next request (scripts, int tests)', async () => {
    revalidatePath.mockImplementation(() => {
      throw new Error('Invariant: static generation store missing in revalidatePath("/x")')
    })
    await expect(callChange('pages', { doc: { slug: 'x', _status: 'published' }, previousDoc: {} })).resolves.toBeDefined()
  })
})

describe('revalidateGlobal', () => {
  beforeEach(() => {
    revalidatePath.mockReset()
  })

  it('site settings revalidate the root layout', () => {
    ;(revalidateGlobal().afterChange as unknown as (a: AnyArgs) => unknown)({ doc: {}, context: {} })
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })
})
