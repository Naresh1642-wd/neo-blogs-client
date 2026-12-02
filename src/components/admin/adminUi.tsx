import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import Pagination from 'react-js-pagination'
import { BsChevronLeft, BsChevronRight } from 'react-icons/bs'
import { FiSearch } from 'react-icons/fi'

import { inputClass } from '../Form/Field'
import type { UserRole } from '../../types'

/* ------------------------------- data hooks ------------------------------- */

/** Loads data for an admin page and reloads when `key` changes or `reload()` is called. */
export function useAdminQuery<T>(load: () => Promise<T>, key: string) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [nonce, setNonce] = useState(0)
  const loadRef = useRef(load)
  loadRef.current = load

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(false)
    loadRef
      .current()
      .then((d) => active && setData(d))
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [key, nonce])

  const reload = useCallback(() => setNonce((n) => n + 1), [])
  return { data, loading, error, reload, setData }
}

export function useDebounced<T>(value: T, ms = 300): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = window.setTimeout(() => setDebounced(value), ms)
    return () => window.clearTimeout(t)
  }, [value, ms])
  return debounced
}

/* ------------------------------- presentation ----------------------------- */

export const tableWrap = 'neo-surface rounded-2xl shadow-card overflow-x-auto'
export const tableClass = 'w-full text-sm text-left'
export const thClass =
  'px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 border-b border-slate-200/80 dark:border-zinc-800 whitespace-nowrap'
export const tdClass = 'px-4 py-3 border-b border-slate-100 dark:border-zinc-800/70 align-middle'
export const actionBtn =
  'inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap'

export function Toolbar({ children }: { children: ReactNode }) {
  return <div className='flex flex-wrap items-center gap-3'>{children}</div>
}

export function SearchBox({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (v: string) => void
  placeholder: string
}) {
  return (
    <div className='relative flex-1 min-w-[200px] max-w-sm'>
      <FiSearch className='w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none' />
      <input
        type='search'
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={`${inputClass} pl-10 pr-3.5`}
      />
    </div>
  )
}

export function Badge({ tone, children }: { tone: 'green' | 'amber' | 'red' | 'slate' | 'violet' | 'sky'; children: ReactNode }) {
  const tones = {
    green: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
    amber: 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30',
    red: 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30',
    slate: 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700',
    violet: 'bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-500/30',
    sky: 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-500/30',
  }
  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${tones[tone]}`}>
      {children}
    </span>
  )
}

export function RoleBadge({ role }: { role: UserRole }) {
  if (role === 'superadmin') return <Badge tone='violet'>Super admin</Badge>
  if (role === 'admin') return <Badge tone='sky'>Admin</Badge>
  return <Badge tone='slate'>Reader</Badge>
}

export function StateRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className='px-4 py-10 text-center text-sm text-slate-500 dark:text-zinc-400'>
        {children}
      </td>
    </tr>
  )
}

export function Pager({
  page,
  total,
  pageSize,
  onChange,
}: {
  page: number
  total: number
  pageSize: number
  onChange: (page: number) => void
}) {
  if (total <= pageSize) return null
  return (
    <nav aria-label='Pagination'>
      <Pagination
        activePage={page}
        itemsCountPerPage={pageSize}
        totalItemsCount={total}
        pageRangeDisplayed={5}
        onChange={onChange}
        prevPageText={<BsChevronLeft title='Previous Page' />}
        nextPageText={<BsChevronRight title='Next Page' />}
        hideFirstLastPages
      />
    </nav>
  )
}

export const PERMISSION_LABELS: Record<string, string> = {
  'users.view': 'View users',
  'users.suspend': 'Suspend users',
  'users.resetPassword': 'Send password resets',
  'users.delete': 'Delete users',
  'posts.view': 'View all stories',
  'posts.moderate': 'Unpublish / restore stories',
  'posts.delete': 'Delete stories',
  'comments.moderate': 'Moderate comments',
  'admins.manage': 'Manage admins',
  'permissions.grant': 'Grant permissions',
  'roles.manage': 'Manage roles',
  'logs.view': 'View audit logs',
}

/** Grantable permissions grouped by area, with what each one actually allows. */
export const PERMISSION_GROUPS: { area: string; items: { id: string; label: string; help: string }[] }[] = [
  {
    area: 'Users',
    items: [
      { id: 'users.view', label: 'View users', help: 'See the reader list, emails and join dates' },
      { id: 'users.suspend', label: 'Suspend users', help: 'Block and unblock readers from signing in' },
      { id: 'users.resetPassword', label: 'Send password resets', help: 'Email a reader a reset link and sign them out' },
      { id: 'users.delete', label: 'Delete users', help: 'Permanently remove a reader and all their content' },
    ],
  },
  {
    area: 'Stories',
    items: [
      { id: 'posts.view', label: 'View all stories', help: 'Including drafts and scheduled stories' },
      { id: 'posts.moderate', label: 'Take down / restore', help: 'Unpublish a story with a reason, or restore it' },
      { id: 'posts.delete', label: 'Delete stories', help: 'Permanently remove a story' },
    ],
  },
  {
    area: 'Comments',
    items: [{ id: 'comments.moderate', label: 'Moderate comments', help: 'Review recent comments and delete them' }],
  },
]

/** Starting points offered when creating a role. */
export const ROLE_TEMPLATES: { name: string; description: string; color: string; permissions: string[] }[] = [
  { name: 'Moderator', description: 'Keeps stories and comments within the rules', color: 'amber', permissions: ['posts.view', 'posts.moderate', 'comments.moderate'] },
  { name: 'Support', description: 'Helps readers with their accounts', color: 'sky', permissions: ['users.view', 'users.suspend', 'users.resetPassword'] },
  { name: 'Editor', description: 'Full control over published content', color: 'violet', permissions: ['posts.view', 'posts.moderate', 'posts.delete', 'comments.moderate'] },
  { name: 'Viewer', description: 'Read-only access to users and stories', color: 'slate', permissions: ['users.view', 'posts.view'] },
]

/** Tailwind classes for each role colour (dot + soft badge). */
export const ROLE_COLOR_CLASSES: Record<string, { dot: string; badge: string }> = {
  indigo: { dot: 'bg-indigo-500', badge: 'bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30' },
  violet: { dot: 'bg-violet-500', badge: 'bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-500/30' },
  sky: { dot: 'bg-sky-500', badge: 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-500/30' },
  cyan: { dot: 'bg-cyan-500', badge: 'bg-cyan-50 dark:bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-200 dark:border-cyan-500/30' },
  emerald: { dot: 'bg-emerald-500', badge: 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30' },
  amber: { dot: 'bg-amber-500', badge: 'bg-amber-50 dark:bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30' },
  rose: { dot: 'bg-rose-500', badge: 'bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30' },
  slate: { dot: 'bg-slate-500', badge: 'bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700' },
}

export function CustomRoleBadge({ name, color }: { name: string; color?: string | null }) {
  const c = ROLE_COLOR_CLASSES[color ?? 'indigo'] ?? ROLE_COLOR_CLASSES.indigo
  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-bold border whitespace-nowrap ${c.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
      {name}
    </span>
  )
}

export const formatDate =(iso?: string) =>
  iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : ''
