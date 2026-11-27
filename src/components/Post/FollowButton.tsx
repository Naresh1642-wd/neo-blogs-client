import { useState } from 'react'
import { FiUserPlus, FiUserCheck } from 'react-icons/fi'

import { useAuthGuard } from '../../hooks/useAuthGuard'
import { toggleFollow } from '../../services/user'
import { useAppDispatch } from '../../store/hooks'

interface FollowButtonProps {
  authorId: string
  authorName?: string
  /** Called with the author's new follower count after a successful toggle. */
  onChange?: (isFollowing: boolean, followersCount: number) => void
  size?: 'sm' | 'md'
}

function FollowButton({ authorId, authorName, onChange, size = 'md' }: FollowButtonProps) {
  const dispatch = useAppDispatch()
  const { user, guard } = useAuthGuard()
  const [busy, setBusy] = useState(false)

  // You cannot follow yourself.
  if (user?.result._id === authorId) return null

  const following = Boolean(user?.result.following?.includes(authorId))
  const sizing = size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm'

  const handleClick = async () => {
    if (busy || !guard('follow authors')) return
    setBusy(true)
    const result = await dispatch(toggleFollow(authorId))
    setBusy(false)
    if (result) onChange?.(result.isFollowing, result.followersCount)
  }

  return (
    <button
      type='button'
      onClick={handleClick}
      disabled={busy}
      aria-pressed={following}
      aria-label={
        following
          ? `Unfollow ${authorName || 'author'}`
          : `Follow ${authorName || 'author'}`
      }
      className={`btn-anim inline-flex items-center gap-1.5 rounded-full font-semibold border disabled:opacity-60 ${sizing} ${
        following
          ? 'bg-slate-100 dark:bg-zinc-800 text-slate-700 dark:text-zinc-200 border-slate-200 dark:border-zinc-700 hover:text-rose-600 dark:hover:text-rose-400'
          : 'bg-indigo-600 text-white border-indigo-600 hover:bg-indigo-500 shadow-sm shadow-indigo-500/25'
      }`}
    >
      {following ? (
        <FiUserCheck className='w-3.5 h-3.5' />
      ) : (
        <FiUserPlus className='w-3.5 h-3.5' />
      )}
      <span>{following ? 'Following' : 'Follow'}</span>
    </button>
  )
}

export default FollowButton
