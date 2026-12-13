import { LEGACY_EMPTY_QUERY } from '../constants/domain'
import { FEED_RANGES, FEED_SORTS } from '../constants/limits'
import { ROUTES } from '../constants/routes'
import type { FeedParams, FeedRange, FeedSort } from '../types'

export const DEFAULT_FEED: FeedParams = {
  page: 1,
  title: '',
  tags: [],
  sort: 'latest',
  range: 'any',
  feed: 'all',
}

function clean(value: string | null): string {
  return value && value !== LEGACY_EMPTY_QUERY ? value.trim() : ''
}

export function parsePageParam(rawValue: string | null): number {
  const parsed = parseInt(rawValue || '1', 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 1
}

export function parseFeedParams(search: string): FeedParams {
  const params = new URLSearchParams(search)
  const sort = params.get('sort') as FeedSort | null
  const range = params.get('range') as FeedRange | null

  return {
    page: parsePageParam(params.get('page')),
    title: clean(params.get('title')),
    tags: clean(params.get('tags'))
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    sort: sort && FEED_SORTS.includes(sort) ? sort : 'latest',
    range: range && FEED_RANGES.includes(range) ? range : 'any',
    feed: params.get('feed') === 'following' ? 'following' : 'all',
    author: clean(params.get('author')) || undefined,
  }
}

export function isSearching(p: FeedParams): boolean {
  return Boolean(p.title) || p.tags.length > 0
}

export function buildFeedUrl(p: Partial<FeedParams>, base: string = ROUTES.POSTS): string {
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
  return qs === 'page=1' ? base : `${base}?${qs}`
}

export function feedKey(p: FeedParams): string {
  return JSON.stringify([p.title, p.tags, p.sort, p.range, p.feed, p.author])
}
