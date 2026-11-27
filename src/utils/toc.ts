export interface TocItem {
  id: string
  text: string
  level: 1 | 2 | 3
}

export interface TocResult {
  html: string
  items: TocItem[]
}

function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '') || 'section'
  )
}

/**
 * Gives every h1-h3 in already-sanitised article HTML a unique id and returns
 * the heading list for a table of contents.
 */
export function buildToc(html: string): TocResult {
  if (!html || typeof DOMParser === 'undefined') return { html, items: [] }

  const doc = new DOMParser().parseFromString(`<div id="root">${html}</div>`, 'text/html')
  const root = doc.getElementById('root')
  if (!root) return { html, items: [] }

  const used = new Map<string, number>()
  const items: TocItem[] = []

  root.querySelectorAll('h1, h2, h3').forEach((el) => {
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

export function readingMinutes(plainText: string, wpm = 180): number {
  const words = plainText.split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.ceil(words / wpm))
}
