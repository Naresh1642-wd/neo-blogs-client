import { NavLink, Link, Outlet, useNavigate, useOutletContext } from 'react-router-dom'
import {
  FiActivity,
  FiBookOpen,
  FiFileText,
  FiGrid,
  FiKey,
  FiLogOut,
  FiMessageSquare,
  FiShield,
  FiUsers,
} from 'react-icons/fi'
import type { IconType } from 'react-icons'

import { logUserOut } from '../../slices/authSlice'
import { useAppDispatch } from '../../store/hooks'
import type { AdminMe } from '../../types'

interface Tab {
  to: string
  label: string
  icon: IconType
  /** Shown only when the admin has this permission. */
  needs?: string
}

const TABS: Tab[] = [
  { to: '/admin', label: 'Overview', icon: FiGrid },
  { to: '/admin/users', label: 'Users', icon: FiUsers, needs: 'users.view' },
  { to: '/admin/posts', label: 'Stories', icon: FiFileText, needs: 'posts.view' },
  { to: '/admin/comments', label: 'Comments', icon: FiMessageSquare, needs: 'comments.moderate' },
  { to: '/admin/admins', label: 'Admins', icon: FiShield, needs: 'admins.manage' },
  { to: '/admin/roles', label: 'Roles', icon: FiKey, needs: 'roles.manage' },
  { to: '/admin/audit', label: 'Audit log', icon: FiActivity, needs: 'logs.view' },
]

export const can = (me: AdminMe, permission: string) => me.permissions.includes(permission)

/** Shell for every admin page: title, role badge, section tabs and sign out. */
function AdminLayout() {
  const me = useOutletContext<AdminMe>()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const isSuper = me.role === 'superadmin'

  const handleLogout = () => {
    dispatch(logUserOut())
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className='space-y-6'>
      <header className='flex flex-wrap items-center justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25'>
            <FiShield className='w-6 h-6' />
          </div>
          <div>
            <h1 className='text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white'>
              {isSuper ? 'Super admin' : 'Admin'} console
            </h1>
            <p className='text-sm text-slate-500 dark:text-zinc-400'>
              Signed in as <strong className='text-slate-700 dark:text-zinc-200'>{me.name}</strong>{' '}
              <span
                className={`ml-1 px-2 py-0.5 rounded-full text-[11px] font-bold border ${
                  isSuper
                    ? 'bg-violet-50 dark:bg-violet-500/15 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-500/30'
                    : 'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-500/30'
                }`}
              >
                {isSuper ? 'SUPER ADMIN' : 'ADMIN'}
              </span>
            </p>
          </div>
        </div>
        <div className='flex items-center gap-2'>
          <Link
            to='/posts'
            className='btn-anim inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700'
          >
            <FiBookOpen className='w-4 h-4' />
            <span>View site</span>
          </Link>
          <button
            type='button'
            onClick={handleLogout}
            className='btn-anim inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 border border-rose-200/80 dark:border-rose-500/20'
          >
            <FiLogOut className='w-4 h-4' />
            <span>Sign out</span>
          </button>
        </div>
      </header>

      <nav aria-label='Admin sections' className='overflow-x-auto -mx-1 px-1'>
        <ul className='inline-flex min-w-max p-1 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800'>
          {TABS.filter((t) => !t.needs || can(me, t.needs)).map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                end
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                    isActive
                      ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
                  }`
                }
              >
                <Icon className='w-4 h-4' />
                <span>{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <Outlet context={me} />
    </div>
  )
}

export default AdminLayout

/** Wraps an admin page that needs a permission; shows a friendly message instead of an error. */
export function Gate({ permission, children }: { permission: string; children: JSX.Element }) {
  const me = useOutletContext<AdminMe>()
  if (can(me, permission)) return children
  return (
    <div className='neo-surface rounded-3xl p-10 text-center shadow-card space-y-2'>
      <FiShield className='w-8 h-8 mx-auto text-slate-400' />
      <p className='font-semibold text-slate-900 dark:text-white'>You do not have access to this section</p>
      <p className='text-sm text-slate-500 dark:text-zinc-400'>Ask the super admin to grant the permission you need.</p>
    </div>
  )
}
