import { beforeEach, describe, expect, it, vi } from 'vitest'

const { revalidatePath } = vi.hoisted(() => ({ revalidatePath: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath }))

import { pathsFor, revalidateCollection, revalidateGlobal } from '../revalidate'

type AnyArgs = Record<string, unknown>
const callChange = (collection: string, args: AnyArgs) =>
  (revalidateCollection(collection).afterChange as unknown as (a: AnyArgs) => unknown)({ context: {}, ...args })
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
  })

  it('revalidates the literal paths of a published page', () => {
    callChange('pages', { doc: { slug: 'lezzetler', _status: 'published' }, previousDoc: { slug: 'lezzetler', _status: 'published' } })
    expect(revalidatePath).toHaveBeenCalledWith('/lezzetler')
  })

  // Menu / quick-link labels fall back to the referenced doc's title, and the
  // header + footer live in the root layout of every page.
  it.each(['pages', 'events', 'news'])('%s: any published change also revalidates the root layout (menu labels)', (c) => {
    callChange(c, { doc: { slug: 'x', _status: 'published' }, previousDoc: { slug: 'x', _status: 'published' } })
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it.each(['pages', 'events', 'news'])('%s: creation (no previous doc) also revalidates the root layout', (c) => {
    callChange(c, { doc: { slug: 'yeni', _status: 'published' }, previousDoc: undefined })
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it('a draft save of a never-published doc still does not touch the layout', () => {
    callChange('events', { doc: { slug: 'x', _status: 'draft' }, previousDoc: undefined })
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  it('also revalidates the previous slug (and every page, for links) when the slug changed', () => {
    callChange('pages', { doc: { slug: 'yeni', _status: 'published' }, previousDoc: { slug: 'eski', _status: 'published' } })
    expect(revalidatePath).toHaveBeenCalledWith('/yeni')
    expect(revalidatePath).toHaveBeenCalledWith('/eski')
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it('skips draft saves of a never-published doc', () => {
    callChange('pages', { doc: { slug: 'taslak', _status: 'draft' }, previousDoc: { slug: 'taslak', _status: 'draft' } })
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  it('skips everything when context.disableRevalidate is set (seed)', () => {
    callChange('pages', {
      doc: { slug: 'home', _status: 'published' },
      previousDoc: {},
      context: { disableRevalidate: true },
    })
    callDelete('news', { doc: { slug: 'x' }, context: { disableRevalidate: true } })
    expect(revalidatePath).not.toHaveBeenCalled()
  })

  it('block-data collections revalidate all pages with layout type, using route-file patterns', () => {
    callChange('media', { doc: { id: 1 }, previousDoc: {} })
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
    expect(revalidatePath).toHaveBeenCalledWith('/(site)/[slug]', 'layout')
    expect(revalidatePath).toHaveBeenCalledWith('/(site)/etkinlikler/[slug]', 'layout')
  })

  it('events also refresh pages that can host event list / program blocks', () => {
    callChange('events', { doc: { slug: 'e', _status: 'published' }, previousDoc: { slug: 'e', _status: 'published' } })
    expect(revalidatePath).toHaveBeenCalledWith('/etkinlikler/e')
    expect(revalidatePath).toHaveBeenCalledWith('/(site)/[slug]', 'layout')
    expect(revalidatePath).toHaveBeenCalledWith('/(site)/etkinlikler/[slug]', 'layout')
  })

  it('afterDelete revalidates the deleted doc paths and every page (dangling links)', () => {
    callDelete('news', { doc: { slug: 'silinen' } })
    expect(revalidatePath).toHaveBeenCalledWith('/haberler/silinen')
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it('never throws when called outside a Next request (scripts, int tests)', () => {
    revalidatePath.mockImplementation(() => {
      throw new Error('Invariant: static generation store missing in revalidatePath("/x")')
    })
    expect(() => callChange('pages', { doc: { slug: 'x', _status: 'published' }, previousDoc: {} })).not.toThrow()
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
