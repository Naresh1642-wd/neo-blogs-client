import TimeAgo from 'javascript-time-ago'
import en from 'javascript-time-ago/locale/en'

import { stripHtml } from './text'
import { readingMinutes } from './toc'

TimeAgo.addLocale(en)
const timeAgo = new TimeAgo('en-US')

export function estimateReadTime(html = ''): string {
  return `${readingMinutes(stripHtml(html))} min read`
}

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

export function formatRelativeTime(value?: string | Date | number): string {
  const date = value instanceof Date ? value : new Date(value ?? Date.now())
  return Number.isNaN(date.getTime()) ? '' : timeAgo.format(date)
}

export function formatCount(n = 0): string {
  return new Intl.NumberFormat(undefined, { notation: 'compact' }).format(n)
}

export function scrollToTopSmooth(): void {
  window.scrollTo({ top: 0, behavior: 'smooth' })
}
