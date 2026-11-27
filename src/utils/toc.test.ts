import { buildToc, readingMinutes } from './toc'
import { formatCount, toLocalInputValue } from './format'

describe('buildToc', () => {
  it('adds unique ids to headings and lists them with levels', () => {
    const { html, items } = buildToc(
      '<h1>Intro</h1><p>x</p><h2>Setup</h2><h2>Setup</h2><h3>Deep dive!</h3>'
    )
    expect(items).toEqual([
      { id: 'intro', text: 'Intro', level: 1 },
      { id: 'setup', text: 'Setup', level: 2 },
      { id: 'setup-2', text: 'Setup', level: 2 },
      { id: 'deep-dive', text: 'Deep dive!', level: 3 },
    ])
    expect(html).toContain('<h1 id="intro">Intro</h1>')
    expect(html).toContain('id="setup-2"')
  })

  it('skips empty headings and leaves other markup alone', () => {
    const { html, items } = buildToc('<h2> </h2><p>Hello <strong>world</strong></p>')
    expect(items).toHaveLength(0)
    expect(html).toContain('<strong>world</strong>')
  })

  it('handles non-latin headings', () => {
    const { items } = buildToc('<h2>Привет мир</h2>')
    expect(items[0].id).toBe('привет-мир')
  })

  it('returns input untouched when empty', () => {
    expect(buildToc('')).toEqual({ html: '', items: [] })
  })
})

describe('readingMinutes', () => {
  it('is at least one minute and rounds up', () => {
    expect(readingMinutes('')).toBe(1)
    expect(readingMinutes('word '.repeat(181))).toBe(2)
  })
})

describe('format helpers', () => {
  it('formats a datetime-local value in local time', () => {
    expect(toLocalInputValue(new Date(2026, 0, 5, 9, 7))).toBe('2026-01-05T09:07')
  })

  it('compacts large counts', () => {
    expect(formatCount(0)).toBe('0')
    expect(formatCount(1500)).toMatch(/1\.5K/i)
  })
})
