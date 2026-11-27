import { useNavigate } from 'react-router-dom'
import {
  FiArchive,
  FiCalendar,
  FiChevronsDown,
  FiClock,
  FiGrid,
  FiHeart,
  FiList,
  FiMessageSquare,
  FiTrendingUp,
  FiUsers,
} from 'react-icons/fi'

import { useAppSelector } from '../../store/hooks'
import type { FeedParams, FeedRange, FeedSort } from '../../types'
import { buildFeedUrl } from '../../utils/feedParams'
import Select, { type SelectOption } from '../ui/Select'

export type ViewMode = 'pages' | 'infinite'

interface FeedToolbarProps {
  params: FeedParams
  mode: ViewMode
  onModeChange: (mode: ViewMode) => void
}

const SORT_OPTIONS: SelectOption<FeedSort>[] = [
  { value: 'latest', label: 'Newest', icon: <FiClock className='h-4 w-4' /> },
  { value: 'trending', label: 'Trending', icon: <FiTrendingUp className='h-4 w-4' /> },
  { value: 'popular', label: 'Most liked', icon: <FiHeart className='h-4 w-4' /> },
  { value: 'discussed', label: 'Most discussed', icon: <FiMessageSquare className='h-4 w-4' /> },
  { value: 'oldest', label: 'Oldest', icon: <FiArchive className='h-4 w-4' /> },
]

const RANGE_OPTIONS: SelectOption<FeedRange>[] = [
  { value: 'any', label: 'All time', icon: <FiCalendar className='h-4 w-4' /> },
  { value: 'day', label: 'Past 24 hours', icon: <FiCalendar className='h-4 w-4' /> },
  { value: 'week', label: 'Past week', icon: <FiCalendar className='h-4 w-4' /> },
  { value: 'month', label: 'Past month', icon: <FiCalendar className='h-4 w-4' /> },
  { value: 'year', label: 'Past year', icon: <FiCalendar className='h-4 w-4' /> },
]

function FeedToolbar({ params, mode, onModeChange }: FeedToolbarProps) {
  const navigate = useNavigate()
  const { user } = useAppSelector((state) => state.auth)

  const go = (change: Partial<FeedParams>) =>
    navigate(buildFeedUrl({ ...params, ...change, page: 1 }))

  const tabClass = (active: boolean) =>
    `inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${
      active
        ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
        : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
    }`

  return (
    <div className='flex flex-wrap items-center gap-3 mb-5'>
      {user && (
        <div
          role='tablist'
          aria-label='Story source'
          className='inline-flex p-1 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800'
        >
          <button
            type='button'
            role='tab'
            aria-selected={params.feed === 'all'}
            onClick={() => go({ feed: 'all' })}
            className={tabClass(params.feed === 'all')}
          >
            <FiGrid className='w-3.5 h-3.5' />
            <span>All stories</span>
          </button>
          <button
            type='button'
            role='tab'
            aria-selected={params.feed === 'following'}
            onClick={() => go({ feed: 'following' })}
            className={tabClass(params.feed === 'following')}
          >
            <FiUsers className='w-3.5 h-3.5' />
            <span>Following</span>
          </button>
        </div>
      )}

      <div className='flex flex-wrap items-center gap-2 sm:ml-auto'>
        <Select
          label='Sort stories'
          value={params.sort}
          options={SORT_OPTIONS}
          onChange={(sort) => go({ sort })}
          className='w-44'
        />

        <Select
          label='Filter by date'
          value={params.range}
          options={RANGE_OPTIONS}
          onChange={(range) => go({ range })}
          className='w-44'
          alignRight
        />

        <div
          role='group'
          aria-label='Browsing style'
          className='inline-flex p-1 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800'
        >
          <button
            type='button'
            onClick={() => onModeChange('pages')}
            aria-pressed={mode === 'pages'}
            title='Numbered pages'
            className={tabClass(mode === 'pages')}
          >
            <FiList className='w-3.5 h-3.5' />
            <span className='sr-only sm:not-sr-only'>Pages</span>
          </button>
          <button
            type='button'
            onClick={() => onModeChange('infinite')}
            aria-pressed={mode === 'infinite'}
            title='Endless scrolling'
            className={tabClass(mode === 'infinite')}
          >
            <FiChevronsDown className='w-3.5 h-3.5' />
            <span className='sr-only sm:not-sr-only'>Scroll</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default FeedToolbar
