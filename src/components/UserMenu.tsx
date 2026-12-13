import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  FiBarChart2,
  FiBookmark,
  FiChevronDown,
  FiDownload,
  FiLogOut,
  FiSettings,
  FiShield,
  FiUser,
} from 'react-icons/fi'

import { USER_ROLE } from '../constants/domain'
import { ROUTES } from '../constants/routes'
import { usePwaInstall } from '../hooks/usePwaInstall'
import { logUserOut } from '../slices/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import UserAvatar from './UserAvatar'

const itemClass =
  'flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 focus:bg-slate-100 dark:focus:bg-zinc-800 focus:outline-none transition-colors text-left'

function UserMenu() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { user } = useAppSelector((state) => state.auth)
  const { canInstall, install } = usePwaInstall()
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)
  const buttonRef = useRef<HTMLButtonElement | null>(null)
  const menuRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    menuRef.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  if (!user) return null
  const me = user.result

  const close = (returnFocus = true) => {
    setOpen(false)
    if (returnFocus) buttonRef.current?.focus()
  }

  const handleMenuKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []
    )
    const index = items.indexOf(document.activeElement as HTMLElement)
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      items[(index + 1) % items.length]?.focus()
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      items[(index - 1 + items.length) % items.length]?.focus()
    } else if (e.key === 'Tab') {
      setOpen(false)
    }
  }

  const handleLogout = () => {
    setOpen(false)
    dispatch(logUserOut())
    navigate(ROUTES.LANDING)
  }

  return (
    <div ref={rootRef} className='relative'>
      <button
        ref={buttonRef}
        type='button'
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup='menu'
        aria-expanded={open}
        aria-label={`Account menu for ${me.name}`}
        className='btn-anim flex items-center gap-2 bg-slate-100/80 dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-full py-1 pl-1 pr-2 sm:pr-3 hover:border-indigo-300 dark:hover:border-indigo-500/40'
      >
        <UserAvatar name={me.name} src={me.avatar} className='w-7 h-7 text-xs' />
        <span className='hidden sm:inline text-xs font-semibold text-slate-700 dark:text-zinc-200 max-w-[120px] truncate'>
          {me.name}
        </span>
        <FiChevronDown
          className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-200 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          ref={menuRef}
          role='menu'
          aria-label='Account'
          onKeyDown={handleMenuKey}
          className='animate-scale-in origin-top-right absolute right-0 mt-2 w-60 p-1.5 rounded-2xl neo-surface shadow-card-hover z-50'
        >
          <div className='px-3 py-2 mb-1 border-b border-slate-200/70 dark:border-zinc-800'>
            <p className='text-sm font-bold text-slate-900 dark:text-white truncate'>{me.name}</p>
            <p className='text-xs text-slate-500 dark:text-zinc-400 truncate'>{me.email}</p>
          </div>

          <Link role='menuitem' to={`/profile/${me._id}`} onClick={() => close(false)} className={itemClass}>
            <FiUser className='w-4 h-4 text-indigo-500' />
            <span>My profile</span>
          </Link>
          <Link role='menuitem' to={ROUTES.DASHBOARD} onClick={() => close(false)} className={itemClass}>
            <FiBarChart2 className='w-4 h-4 text-indigo-500' />
            <span>Dashboard</span>
          </Link>
          <Link role='menuitem' to={ROUTES.SAVED} onClick={() => close(false)} className={itemClass}>
            <FiBookmark className='w-4 h-4 text-indigo-500' />
            <span>Saved stories</span>
          </Link>
          <Link role='menuitem' to={ROUTES.SETTINGS} onClick={() => close(false)} className={itemClass}>
            <FiSettings className='w-4 h-4 text-indigo-500' />
            <span>Settings</span>
          </Link>
          {(me.role === USER_ROLE.ADMIN || me.role === USER_ROLE.SUPERADMIN) && (
            <Link role='menuitem' to={ROUTES.ADMIN} onClick={() => close(false)} className={itemClass}>
              <FiShield className='w-4 h-4 text-indigo-500' />
              <span>{me.role === USER_ROLE.SUPERADMIN ? 'Super admin console' : 'Admin console'}</span>
            </Link>
          )}
          {canInstall && (
            <button
              type='button'
              role='menuitem'
              onClick={() => {
                close(false)
                install()
              }}
              className={itemClass}
            >
              <FiDownload className='w-4 h-4 text-indigo-500' />
              <span>Install app</span>
            </button>
          )}

          <div className='my-1 border-t border-slate-200/70 dark:border-zinc-800' />
          <button
            type='button'
            role='menuitem'
            onClick={handleLogout}
            className={`${itemClass} text-rose-600 dark:text-rose-400`}
          >
            <FiLogOut className='w-4 h-4' />
            <span>Log out</span>
          </button>
        </div>
      )}
    </div>
  )
}

export default UserMenu
