import { Link, useNavigate } from 'react-router-dom'
import { FiArrowLeft, FiCompass, FiHome } from 'react-icons/fi'

import { useDocumentMeta } from '../hooks/useDocumentMeta'

function NotFound() {
  const navigate = useNavigate()
  useDocumentMeta({ title: 'Page not found' })

  return (
    <div className='max-w-xl mx-auto py-8 sm:py-16'>
      <div className='animate-scale-in neo-surface rounded-3xl p-8 sm:p-12 text-center shadow-card space-y-6'>
        <div className='animate-float w-16 h-16 mx-auto rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25'>
          <FiCompass className='w-8 h-8' />
        </div>

        <div className='space-y-2'>
          <p className='text-5xl sm:text-6xl font-extrabold tracking-tight bg-gradient-to-r from-indigo-600 via-violet-600 to-cyan-500 dark:from-indigo-400 dark:via-violet-400 dark:to-cyan-400 bg-clip-text text-transparent'>
            404
          </p>
          <h1 className='text-xl sm:text-2xl font-bold text-slate-900 dark:text-white'>
            This page wandered off
          </h1>
          <p className='text-sm text-slate-500 dark:text-zinc-400'>
            The link may be broken, or the story might have been moved or removed.
          </p>
        </div>

        <div className='flex flex-col sm:flex-row items-center justify-center gap-3'>
          <button
            type='button'
            onClick={() => navigate(-1)}
            className='btn-anim w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-white/90 dark:bg-zinc-900/80 border border-slate-200 dark:border-zinc-700'
          >
            <FiArrowLeft className='w-4 h-4' />
            <span>Go back</span>
          </button>
          <Link
            to='/posts'
            className='btn-anim btn-sheen w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/25'
          >
            <FiHome className='w-4 h-4' />
            <span>Browse stories</span>
          </Link>
        </div>
      </div>
    </div>
  )
}

export default NotFound
