import { useState } from 'react'
import { FiBookmark } from 'react-icons/fi'
import { FaBookmark } from 'react-icons/fa'

import { useAuthGuard } from '../../hooks/useAuthGuard'
import { toggleBookmark } from '../../services/user'
import { useAppDispatch } from '../../store/hooks'

interface BookmarkButtonProps {
  postId: string
  /** 'overlay' = round icon over a cover image, 'pill' = labelled button */
  variant?: 'overlay' | 'pill'
  onToggled?: (saved: boolean) => void
}

function BookmarkButton({ postId, variant = 'overlay', onToggled }: BookmarkButtonProps) {
  const dispatch = useAppDispatch()
  const { user, guard } = useAuthGuard()
  const [busy, setBusy] = useState(false)

  const saved = Boolean(user?.result.bookmarks?.includes(postId))
  const label = saved ? 'Remove from saved stories' : 'Save story for later'

  const handleClick = async () => {
    if (busy || !guard('save stories')) return
    setBusy(true)
    const result = await dispatch(toggleBookmark(postId))
    setBusy(false)
    if (result !== null) onToggled?.(result)
  }

  const Icon = saved ? FaBookmark : FiBookmark

  if (variant === 'pill') {
    return (
      <button
        type='button'
        onClick={handleClick}
        aria-pressed={saved}
        aria-label={label}
        disabled={busy}
        className={`btn-anim inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border disabled:opacity-60 ${
          saved
            ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border-indigo-200 dark:border-indigo-500/30'
            : 'bg-slate-50 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-indigo-300 hover:text-indigo-600 dark:hover:text-indigo-400'
        }`}
      >
        <Icon className='w-4 h-4' />
        <span>{saved ? 'Saved' : 'Save'}</span>
      </button>
    )
  }

  return (
    <button
      type='button'
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={label}
      title={label}
      disabled={busy}
      className={`w-8 h-8 rounded-full bg-white/90 dark:bg-zinc-900/90 shadow-sm backdrop-blur-md flex items-center justify-center transition-transform hover:scale-110 disabled:opacity-60 ${
        saved
          ? 'text-indigo-600 dark:text-indigo-400'
          : 'text-slate-700 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-indigo-400'
      }`}
    >
      <Icon className='w-3.5 h-3.5' />
    </button>
  )
}

export default BookmarkButton
