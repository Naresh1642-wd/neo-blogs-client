import type { FeedParams, FeedRange, FeedSort } from '../types'

const SORTS: FeedSort[] = ['latest', 'oldest', 'popular', 'discussed', 'trending']
const RANGES: FeedRange[] = ['any', 'day', 'week', 'month', 'year']

export const DEFAULT_FEED: FeedParams = {
  page: 1,
  title: '',
  tags: [],
  sort: 'latest',
  range: 'any',
  feed: 'all',
}

function clean(value: string | null): string {
  return value && value !== 'none' ? value.trim() : ''
}

/**
 * Reads the feed definition from a URL query string. The legacy "none"
 * placeholder used for empty title/tags is understood and ignored.
 */
export function parseFeedParams(search: string): FeedParams {
  const params = new URLSearchParams(search)
  const rawPage = parseInt(params.get('page') || '1', 10)
  const sort = params.get('sort') as FeedSort | null
  const range = params.get('range') as FeedRange | null

  return {
    page: Number.isFinite(rawPage) && rawPage > 0 ? rawPage : 1,
    title: clean(params.get('title')),
    tags: clean(params.get('tags'))
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    sort: sort && SORTS.includes(sort) ? sort : 'latest',
    range: range && RANGES.includes(range) ? range : 'any',
    feed: params.get('feed') === 'following' ? 'following' : 'all',
    author: clean(params.get('author')) || undefined,
  }
}

/** True when the user is searching or filtering by text/tags. */
export function isSearching(p: FeedParams): boolean {
  return Boolean(p.title) || p.tags.length > 0
}

/** Builds a /posts URL, omitting values that match the defaults. */
export function buildFeedUrl(p: Partial<FeedParams>, base = '/posts'): string {
  const merged = { ...DEFAULT_FEED, ...p }
  const q = new URLSearchParams()
  q.set('page', String(merged.page))
  if (merged.title) q.set('title', merged.title)
  if (merged.tags.length > 0) q.set('tags', merged.tags.join(','))
  if (merged.sort !== 'latest') q.set('sort', merged.sort)
  if (merged.range !== 'any') q.set('range', merged.range)
  if (merged.feed !== 'all') q.set('feed', merged.feed)
  if (merged.author) q.set('author', merged.author)
  const qs = q.toString()
  // A plain first page needs no query string at all.
  return qs === 'page=1' ? base : `${base}?${qs}`
}

/** Feed definition without the page, used to detect "new search" vs "next page". */
export function feedKey(p: FeedParams): string {
  return JSON.stringify([p.title, p.tags, p.sort, p.range, p.feed, p.author])
}
