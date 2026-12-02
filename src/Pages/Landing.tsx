import { Navigate, useNavigate } from 'react-router-dom'
import {
  FiLogIn,
  FiArrowRight,
  FiFeather,
  FiTag,
  FiMessageSquare,
  FiBookOpen,
  FiShield,
} from 'react-icons/fi'
import type { IconType } from 'react-icons'
import { useAppSelector } from '../store/hooks'

interface HighlightItem {
  icon: IconType
  title: string
  description: string
}

const HIGHLIGHTS: HighlightItem[] = [
  {
    icon: FiFeather,
    title: 'Rich Story Studio',
    description:
      'Write formatted articles with headings, code blocks, cover thumbnails, and multiple inline images.',
  },
  {
    icon: FiTag,
    title: 'Instant Search & Tags',
    description:
      'Filter stories by topic pills or search across titles live as you type.',
  },
  {
    icon: FiMessageSquare,
    title: 'Reader Discussions',
    description:
      'Like your favorite stories and join conversations with writers and readers.',
  },
]

function Landing() {
  const { user } = useAppSelector((state) => state.auth)
  const navigate = useNavigate()

  if (user) {
    return <Navigate to='/posts' replace />
  }

  return (
    <div className='max-w-5xl mx-auto py-4 sm:py-10 space-y-10'>
      {/* Main Hero Card */}
      <section className='animate-scale-in relative overflow-hidden neo-surface rounded-3xl p-8 sm:p-12 lg:p-14 shadow-card text-center'>
        <div className='animate-drift absolute -top-28 -left-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl pointer-events-none' />
        <div
          className='animate-drift absolute -bottom-28 -right-24 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl pointer-events-none'
          style={{ animationDelay: '-6s' }}
        />

        <div className='stagger relative max-w-2xl mx-auto space-y-6'>
          {/* Emblem */}
          <div>
            <div className='animate-float w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-indigo-500/25'>
              <svg
                viewBox='0 0 24 24'
                fill='none'
                className='w-8 h-8 text-white'
                stroke='currentColor'
                strokeWidth='2.2'
                strokeLinecap='round'
                strokeLinejoin='round'
              >
                <path d='M5 19V5l14 14V5' />
              </svg>
            </div>
          </div>

          <div
            style={{ ['--i' as string]: 1 }}
            className='inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30'>
            <span className='w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse' />
            <span>Welcome to Neo Blogs</span>
          </div>

          <h1
            style={{ ['--i' as string]: 2 }}
            className='text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight'
          >
            Read freely.{' '}
            <span className='animate-gradient-pan bg-[length:200%_auto] bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 dark:from-indigo-400 dark:via-violet-400 dark:to-cyan-400 bg-clip-text text-transparent'>
              Write boldly.
            </span>
          </h1>

          <p
            style={{ ['--i' as string]: 3 }}
            className='text-sm sm:text-lg text-slate-600 dark:text-zinc-400 leading-relaxed'
          >
            Explore thoughtful stories from our community right away, or sign in
            to publish your own articles, like posts, and leave comments.
          </p>

          {/* Primary Choices: Login vs Continue without Login */}
          <div
            style={{ ['--i' as string]: 4 }}
            className='pt-2 flex flex-col sm:flex-row items-center justify-center gap-3.5'
          >
            <button
              type='button'
              onClick={() => navigate('/auth')}
              className='btn-anim btn-sheen w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-sm sm:text-base font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/30'
            >
              <FiLogIn className='w-4 h-4' />
              <span>Login / Sign Up</span>
            </button>

            <button
              type='button'
              onClick={() => navigate('/posts')}
              className='group btn-anim w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-sm sm:text-base font-semibold text-slate-700 dark:text-zinc-100 bg-white/90 dark:bg-zinc-900/80 hover:bg-slate-100 dark:hover:bg-zinc-800 border border-slate-200 dark:border-zinc-700 shadow-sm hover:shadow-md'
            >
              <FiBookOpen className='w-4 h-4 text-indigo-500' />
              <span>Continue without Login</span>
              <FiArrowRight className='w-4 h-4 transition-transform duration-300 group-hover:translate-x-1' />
            </button>
          </div>

          {/* Staff entrance: admins and the super admin both sign in here */}
          <div style={{ ['--i' as string]: 5 }} className='pt-1'>
            <button
              type='button'
              onClick={() => navigate('/admin/login')}
              className='group btn-anim inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-zinc-300 hover:text-indigo-600 dark:hover:text-indigo-300 bg-transparent hover:bg-indigo-50/70 dark:hover:bg-indigo-500/10 border border-dashed border-slate-300 dark:border-zinc-700 hover:border-indigo-300 dark:hover:border-indigo-500/50'
            >
              <FiShield className='w-4 h-4 text-indigo-500' />
              <span>Admin Login</span>
              <FiArrowRight className='w-4 h-4 transition-transform duration-300 group-hover:translate-x-1' />
            </button>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className='stagger grid grid-cols-1 md:grid-cols-3 gap-5'>
        {HIGHLIGHTS.map(({ icon: Icon, title, description }, i) => (
          <div
            key={title}
            style={{ ['--i' as string]: i + 4 }}
            className='group neo-surface rounded-2xl p-6 shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-[transform,box-shadow] duration-300 space-y-3'
          >
            <div className='transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-500/30 flex items-center justify-center'>
              <Icon className='w-5 h-5' />
            </div>
            <h2 className='text-base font-bold text-slate-900 dark:text-white'>
              {title}
            </h2>
            <p className='text-sm text-slate-600 dark:text-zinc-400 leading-relaxed'>
              {description}
            </p>
          </div>
        ))}
      </section>
    </div>
  )
}

export default Landing
