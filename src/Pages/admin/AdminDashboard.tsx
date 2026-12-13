import { useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import {
  FiCalendar,
  FiCheckCircle,
  FiEdit3,
  FiEyeOff,
  FiKey,
  FiMessageSquare,
  FiShield,
  FiUserPlus,
  FiUserX,
  FiUsers,
} from 'react-icons/fi'
import type { IconType } from 'react-icons'

import * as api from '../../api'
import Skeleton from '../../components/Skeletons/Skeleton'
import { PERMISSION_LABELS } from '../../components/admin/adminUi'
import { USER_ROLE } from '../../constants/domain'
import { ADMIN_OVERVIEW_SKELETON_COUNT } from '../../constants/limits'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import type { AdminMe, AdminOverview } from '../../types'
import { formatCount } from '../../utils/format'

function StatCard({ icon: Icon, label, value }: { icon: IconType; label: string; value: number }) {
  return (
    <div className='neo-surface rounded-2xl p-4 shadow-card flex items-center gap-3'>
      <div className='w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0'>
        <Icon className='w-5 h-5' />
      </div>
      <div className='min-w-0'>
        <p className='text-xl font-extrabold text-slate-900 dark:text-white leading-tight'>{formatCount(value)}</p>
        <p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 truncate'>
          {label}
        </p>
      </div>
    </div>
  )
}

function AdminDashboard() {
  const me = useOutletContext<AdminMe>()
  const [overview, setOverview] = useState<AdminOverview | null>(null)
  const [error, setError] = useState(false)

  useDocumentMeta({ title: me.role === USER_ROLE.SUPERADMIN ? 'Super admin' : 'Admin' })

  useEffect(() => {
    let active = true
    api
      .getAdminOverview()
      .then(({ data }) => active && setOverview(data))
      .catch(() => active && setError(true))
    return () => {
      active = false
    }
  }, [])

  const cards: [IconType, string, number][] = overview
    ? [
        [FiUsers, 'Readers', overview.users],
        [FiUserPlus, 'New this week', overview.newUsersThisWeek],
        [FiUserX, 'Suspended', overview.suspendedUsers],
        [FiCheckCircle, 'Published stories', overview.posts.published],
        [FiEdit3, 'Drafts', overview.posts.drafts],
        [FiCalendar, 'Scheduled', overview.posts.scheduled],
        [FiEyeOff, 'Taken down', overview.posts.moderated],
        [FiMessageSquare, 'Comments', overview.comments],
        ...(overview.admins !== null ? [[FiShield, 'Staff accounts', overview.admins] as [IconType, string, number]] : []),
      ]
    : []

  return (
    <div className='space-y-6'>
      <section aria-label='Platform overview' className='stagger grid grid-cols-2 lg:grid-cols-4 gap-4'>
        {error ? (
          <p className='col-span-full neo-surface rounded-2xl p-6 text-sm text-slate-500 dark:text-zinc-400'>
            The overview could not be loaded. Please refresh.
          </p>
        ) : !overview ? (
          [...Array(ADMIN_OVERVIEW_SKELETON_COUNT)].map((_, i) => (
            <div key={i} className='neo-surface rounded-2xl p-4 flex items-center gap-3'>
              <Skeleton className='w-10 h-10 rounded-xl' />
              <div className='space-y-2 flex-1'>
                <Skeleton className='h-5 w-12 rounded' />
                <Skeleton className='h-3 w-16 rounded' />
              </div>
            </div>
          ))
        ) : (
          cards.map(([icon, label, value], i) => (
            <div key={label} style={{ ['--i' as string]: i }}>
              <StatCard icon={icon} label={label} value={value} />
            </div>
          ))
        )}
      </section>

      <section className='neo-surface rounded-3xl p-6 sm:p-8 shadow-card space-y-4'>
        <div className='flex items-center gap-2.5'>
          <FiKey className='w-5 h-5 text-indigo-500' />
          <h2 className='text-lg font-bold text-slate-900 dark:text-white'>Your access</h2>
        </div>
        {me.permissions.length === 0 ? (
          <p className='text-sm text-slate-500 dark:text-zinc-400'>
            No permissions have been granted to this admin account yet. Ask the super admin to grant some.
          </p>
        ) : (
          <ul className='flex flex-wrap gap-2'>
            {me.permissions.map((permission) => (
              <li
                key={permission}
                className='px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/15 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30'
              >
                {PERMISSION_LABELS[permission] ?? permission}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}

export default AdminDashboard
