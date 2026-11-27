import { stripHtml } from './uploadImage'
import { readingMinutes } from './toc'

export function estimateReadTime(html = ''): string {
  return `${readingMinutes(stripHtml(html))} min read`
}

/** Value for <input type="datetime-local"> in the user's local timezone. */
export function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`
}

export function formatDateTime(iso?: string): string {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      })
}

export function formatCount(n = 0): string {
  return new Intl.NumberFormat(undefined, { notation: 'compact' }).format(n)
}
