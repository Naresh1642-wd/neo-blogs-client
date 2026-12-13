import { MIN_READING_MINUTES, READING_WPM } from '../constants/limits'
import {
  SLUG_EDGE_HYPHENS_REGEX,
  SLUG_NON_ALNUM_REGEX,
  WHITESPACE_REGEX,
} from '../constants/patterns'

export interface TocItem {
  id: string
  text: string
  level: 1 | 2 | 3
}

export interface TocResult {
  html: string
  items: TocItem[]
}

const DEFAULT_SECTION_SLUG = 'section'
const TOC_ROOT_ID = 'root'
const TOC_HEADING_SELECTOR = 'h1, h2, h3'

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(SLUG_NON_ALNUM_REGEX, '-')
      .replace(SLUG_EDGE_HYPHENS_REGEX, '') || DEFAULT_SECTION_SLUG
  )
}

export function buildToc(html: string): TocResult {
  if (!html || typeof DOMParser === 'undefined') return { html, items: [] }

  const doc = new DOMParser().parseFromString(`<div id="${TOC_ROOT_ID}">${html}</div>`, 'text/html')
  const root = doc.getElementById(TOC_ROOT_ID)
  if (!root) return { html, items: [] }

  const used = new Map<string, number>()
  const items: TocItem[] = []

  root.querySelectorAll(TOC_HEADING_SELECTOR).forEach((el) => {
    const text = (el.textContent || '').trim()
    if (!text) return
    const base = slugify(text)
    const count = used.get(base) ?? 0
    used.set(base, count + 1)
    const id = count === 0 ? base : `${base}-${count + 1}`
    el.id = id
    items.push({ id, text, level: Number(el.tagName[1]) as 1 | 2 | 3 })
  })

  return { html: root.innerHTML, items }
}

export function readingMinutes(plainText: string, wpm = READING_WPM): number {
  const words = plainText.split(WHITESPACE_REGEX).filter(Boolean).length
  return Math.max(MIN_READING_MINUTES, Math.ceil(words / wpm))
}
