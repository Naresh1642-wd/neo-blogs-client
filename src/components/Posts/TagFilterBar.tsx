import { useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { FiTag, FiX } from 'react-icons/fi'

import { useAppSelector } from '../../store/hooks'
import { buildFeedUrl, parseFeedParams } from '../../utils/feedParams'
import TagFilterSkeleton from '../Skeletons/TagFilterSkeleton'

const COLLAPSED_COUNT = 12

function TagFilterBar() {
  const { posts, pageInfo } = useAppSelector((state) => state.posts)
  const { loading } = useAppSelector((state) => state.loading)
  const location = useLocation()
  const navigate = useNavigate()
  const [expanded, setExpanded] = useState(false)

  const feedParams = useMemo(() => parseFeedParams(location.search), [location.search])
  const activeTags = feedParams.tags

  const availableTags = useMemo(() => {
    const map = new Map<string, string>()
    const addTag = (tag: unknown) => {
      if (typeof tag !== 'string') return
      const clean = tag.trim()
      if (!clean) return
      const key = clean.toLowerCase()
      if (!map.has(key)) map.set(key, clean)
    }

    ;(pageInfo?.allTags || []).forEach(addTag)
    ;(posts || []).forEach((post) => (post.tags || []).forEach(addTag))
    activeTags.forEach(addTag)

    return Array.from(map.values()).sort((a, b) => a.localeCompare(b))
  }, [pageInfo, posts, activeTags])

  if (loading && availableTags.length === 0) {
    return <TagFilterSkeleton />
  }

  if (availableTags.length === 0) return null

  // Keeps the search text, sort, date range and tab; only the tags change.
  const applyTags = (nextTags: string[]) => {
    navigate(buildFeedUrl({ ...feedParams, tags: nextTags, page: 1 }), {
      replace: true,
    })
  }

  // Active tags always stay visible even when the list is collapsed.
  const visibleTags = expanded
    ? availableTags
    : availableTags.filter(
        (tag, i) =>
          i < COLLAPSED_COUNT ||
          activeTags.some((t) => t.toLowerCase() === tag.toLowerCase())
      )
  const hiddenCount = availableTags.length - visibleTags.length

  const toggleTag = (tag: string) => {
    const exists = activeTags.some(
      (t) => t.toLowerCase() === tag.toLowerCase()
    )
    const nextTags = exists
      ? activeTags.filter((t) => t.toLowerCase() !== tag.toLowerCase())
      : [...activeTags, tag]
    applyTags(nextTags)
  }

  return (
    <div className='neo-surface rounded-2xl px-4 py-3 mb-5 shadow-card flex flex-wrap items-center gap-2'>
      <span className='inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400 mr-1'>
        <FiTag className='w-3.5 h-3.5 text-indigo-500' />
        <span>Topics</span>
      </span>

      <button
        type='button'
        onClick={() => applyTags([])}
        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
          activeTags.length === 0
            ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
            : 'bg-slate-100/90 dark:bg-zinc-800/80 text-slate-600 dark:text-zinc-300 hover:bg-slate-200/80 dark:hover:bg-zinc-700/80 border border-slate-200/80 dark:border-zinc-700/70'
        }`}
      >
        All
      </button>

      {visibleTags.map((tag) => {
        const isActive = activeTags.some(
          (t) => t.toLowerCase() === tag.toLowerCase()
        )
        return (
          <button
            key={tag}
            type='button'
            onClick={() => toggleTag(tag)}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
              isActive
                ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                : 'bg-indigo-50/80 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/30 border border-indigo-200/70 dark:border-indigo-500/30'
            }`}
          >
            #{tag}
          </button>
        )
      })}

      {(hiddenCount > 0 || expanded) && availableTags.length > COLLAPSED_COUNT && (
        <button
          type='button'
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className='px-3 py-1.5 rounded-full text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition-colors'
        >
          {expanded ? 'Show fewer' : `+${hiddenCount} more`}
        </button>
      )}

      {activeTags.length > 0 && (
        <button
          type='button'
          onClick={() => applyTags([])}
          className='ml-auto inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline'
        >
          <FiX className='w-3.5 h-3.5' />
          <span>Clear tags</span>
        </button>
      )}
    </div>
  )
}

export default TagFilterBar
