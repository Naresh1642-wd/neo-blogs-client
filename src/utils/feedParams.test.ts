import { buildFeedUrl, feedKey, isSearching, parseFeedParams } from './feedParams'

describe('parseFeedParams', () => {
  it('returns defaults for an empty query', () => {
    expect(parseFeedParams('')).toEqual({
      page: 1,
      title: '',
      tags: [],
      sort: 'latest',
      range: 'any',
      feed: 'all',
      author: undefined,
    })
  })

  it('understands the legacy "none" placeholder', () => {
    const p = parseFeedParams('?page=2&title=none&tags=none')
    expect(p.page).toBe(2)
    expect(p.title).toBe('')
    expect(p.tags).toEqual([])
    expect(isSearching(p)).toBe(false)
  })

  it('parses title, tags, sort, range and feed', () => {
    const p = parseFeedParams('?title=react&tags=AI,Design&sort=popular&range=week&feed=following')
    expect(p).toMatchObject({
      title: 'react',
      tags: ['AI', 'Design'],
      sort: 'popular',
      range: 'week',
      feed: 'following',
    })
    expect(isSearching(p)).toBe(true)
  })

  it('falls back safely on junk values', () => {
    const p = parseFeedParams('?page=-4&sort=hax&range=forever&feed=x')
    expect(p.page).toBe(1)
    expect(p.sort).toBe('latest')
    expect(p.range).toBe('any')
    expect(p.feed).toBe('all')
  })
})

describe('buildFeedUrl', () => {
  it('omits defaults and the first page', () => {
    expect(buildFeedUrl({})).toBe('/posts')
    expect(buildFeedUrl({ page: 1, sort: 'latest', range: 'any' })).toBe('/posts')
  })

  it('encodes special characters in the search text', () => {
    const url = buildFeedUrl({ title: 'rock & roll #1', page: 1 })
    expect(url).toContain('title=rock+%26+roll+%231')
    expect(parseFeedParams(url.split('?')[1]).title).toBe('rock & roll #1')
  })

  it('round-trips every field', () => {
    const original = {
      page: 3,
      title: 'hooks',
      tags: ['React', 'JavaScript'],
      sort: 'discussed' as const,
      range: 'month' as const,
      feed: 'following' as const,
    }
    const parsed = parseFeedParams(buildFeedUrl(original).split('?')[1])
    expect(parsed).toMatchObject(original)
  })
})

describe('feedKey', () => {
  it('ignores the page but not the filters', () => {
    const a = parseFeedParams('?page=1&title=x')
    const b = parseFeedParams('?page=5&title=x')
    const c = parseFeedParams('?page=1&title=y')
    expect(feedKey(a)).toBe(feedKey(b))
    expect(feedKey(a)).not.toBe(feedKey(c))
  })
})
