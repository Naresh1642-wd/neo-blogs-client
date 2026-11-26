import { NavLink, useNavigate } from 'react-router-dom'
import { FiSun, FiMoon, FiLogOut, FiLogIn, FiFeather } from 'react-icons/fi'

import { logUserOut } from '../slices/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import type { ThemeMode } from '../types'

interface NavbarProps {
  theme: ThemeMode
  toggleTheme: () => void
}

function Navbar({ theme, toggleTheme }: NavbarProps) {
  const { user } = useAppSelector((state) => state.auth)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  return (
    <header className='sticky top-0 z-40 w-full border-b border-slate-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-xl transition-colors'>
      <nav className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex justify-between items-center gap-4'>
        {/* Brand */}
        <NavLink
          to={user ? '/posts' : '/'}
          className='flex items-center gap-3 group focus:outline-none'
        >
          <div className='w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200'>
            <svg
              viewBox='0 0 24 24'
              fill='none'
              className='w-5 h-5 text-white'
              stroke='currentColor'
              strokeWidth='2.2'
              strokeLinecap='round'
              strokeLinejoin='round'
            >
              <path d='M5 19V5l7 7 7-7v14' />
            </svg>
          </div>
          <div className='flex flex-col'>
            <div className='flex items-center gap-1.5'>
              <span className='text-lg sm:text-xl font-extrabold tracking-tight text-slate-900 dark:text-white'>
                Neo
              </span>
              <span className='text-lg sm:text-xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 dark:from-indigo-400 dark:via-violet-400 dark:to-cyan-400 bg-clip-text text-transparent'>
                Blogs
              </span>
            </div>
            <span className='hidden sm:block text-[10px] font-semibold uppercase tracking-[0.2em] text-slate-400 dark:text-zinc-500 leading-none'>
              Ideas & Stories
            </span>
          </div>
        </NavLink>

        {/* Actions */}
        <div className='flex items-center gap-2 sm:gap-3'>
          <NavLink
            to='/posts'
            className={({ isActive }) =>
              `hidden md:inline-flex items-center px-3 py-1.5 rounded-lg text-sm font-semibold transition-colors ${
                isActive
                  ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400'
                  : 'text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-zinc-800/70'
              }`
            }
          >
            Feed
          </NavLink>

          {user && (
            <NavLink
              to='/create'
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-semibold border transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'text-indigo-600 dark:text-indigo-400 bg-indigo-50/80 dark:bg-indigo-500/10 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 border-indigo-200/70 dark:border-indigo-500/25'
                }`
              }
            >
              <FiFeather className='w-3.5 h-3.5' />
              <span>Write</span>
            </NavLink>
          )}

          <button
            type='button'
            onClick={toggleTheme}
            aria-label='Toggle color theme'
            title={
              theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
            }
            className='w-9 h-9 rounded-xl flex items-center justify-center border border-slate-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-900/80 text-slate-600 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-300 dark:hover:border-indigo-500/40 transition-all'
          >
            {theme === 'dark' ? (
              <FiSun className='w-4 h-4' />
            ) : (
              <FiMoon className='w-4 h-4' />
            )}
          </button>

          {user ? (
            <div className='flex items-center gap-2 pl-1 sm:pl-2 border-l border-slate-200 dark:border-zinc-800'>
              <div className='flex items-center gap-2 bg-slate-100/80 dark:bg-zinc-900 border border-slate-200/80 dark:border-zinc-800 rounded-full py-1 pl-1 pr-2.5 sm:pr-3'>
                <div className='w-7 h-7 rounded-full bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center text-xs font-bold shadow-sm'>
                  {user.result?.name?.charAt(0).toUpperCase() || 'U'}
                </div>
                <span className='hidden sm:inline text-xs font-semibold text-slate-700 dark:text-zinc-200 max-w-[120px] truncate'>
                  {user.result?.name}
                </span>
              </div>
              <button
                type='button'
                onClick={() => dispatch(logUserOut())}
                title='Log Out'
                className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 border border-rose-200/80 dark:border-rose-500/20 transition-colors'
              >
                <FiLogOut className='w-3.5 h-3.5' />
                <span className='hidden sm:inline'>Log Out</span>
              </button>
            </div>
          ) : (
            <button
              type='button'
              onClick={() => navigate('/auth')}
              className='inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-sm shadow-indigo-500/25 hover:shadow-md hover:shadow-indigo-500/30 transition-all'
            >
              <FiLogIn className='w-4 h-4' />
              <span>Sign In</span>
            </button>
          )}
        </div>
      </nav>
    </header>
  )
}

export default Navbar
