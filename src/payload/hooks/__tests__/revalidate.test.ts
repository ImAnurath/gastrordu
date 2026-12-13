import { beforeEach, describe, expect, it, vi } from 'vitest'

const { revalidatePath, findVersions } = vi.hoisted(() => ({ revalidatePath: vi.fn(), findVersions: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath }))

import { pathsFor, revalidateCollection, revalidateGlobal } from '../revalidate'

type AnyArgs = Record<string, unknown>
const req = { payload: { findVersions } }
const callChange = (collection: string, args: AnyArgs) =>
  (revalidateCollection(collection).afterChange as unknown as (a: AnyArgs) => Promise<unknown>)({
    context: {},
    req,
    ...args,
  })
/** The last published version before the one just written (`latest: true`). */
const lastPublished = (slug: string) =>
  findVersions.mockResolvedValue({ docs: [{ latest: false, version: { slug, _status: 'published' } }] })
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
    findVersions.mockReset()
    findVersions.mockResolvedValue({ docs: [] })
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
    lastPublished('eski')
    await callChange('pages', { doc: { id: 1, slug: 'yeni', _status: 'published' }, previousDoc: { slug: 'eski', _status: 'published' } })
    expect(findVersions).toHaveBeenCalledWith(expect.objectContaining({ collection: 'pages', req }))
    expect(revalidatePath).toHaveBeenCalledWith('/yeni')
    expect(revalidatePath).toHaveBeenCalledWith('/eski')
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  // previousDoc is the latest version, which may be a draft with the new slug already.
  it('compares against the last published slug, not a draft previousDoc', async () => {
    lastPublished('eski')
    await callChange('events', { doc: { id: 1, slug: 'yeni', _status: 'published' }, previousDoc: { slug: 'yeni', _status: 'draft' } })
    expect(revalidatePath).toHaveBeenCalledWith('/etkinlikler/eski')
  })

  it('non-slug collections never look up versions', async () => {
    await callChange('media', { doc: { id: 1 }, previousDoc: {} })
    expect(findVersions).not.toHaveBeenCalled()
  })

  it('skips draft saves of a never-published doc', async () => {
    await callChange('pages', { doc: { slug: 'taslak', _status: 'draft' }, previousDoc: { slug: 'taslak', _status: 'draft' } })
    expect(revalidatePath).not.toHaveBeenCalled()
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
    await callChange('news', { doc: { slug: 'x', _status: 'draft' }, previousDoc: { slug: 'x', _status: 'published' } })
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
