import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiEdit3,
  FiEye,
  FiFeather,
  FiFileText,
  FiHeart,
  FiMessageSquare,
  FiTrash2,
  FiExternalLink,
  FiEyeOff,
  FiCalendar,
  FiBarChart2,
} from 'react-icons/fi'

import * as api from '../api'
import Skeleton from '../components/Skeletons/Skeleton'
import { APP_NAME } from '../constants/app'
import { POST_STATUS } from '../constants/domain'
import {
  DASHBOARD_LIST_SKELETON_COUNT,
  DASHBOARD_STATS_SKELETON_COUNT,
  DASHBOARD_ITEM_STAGGER_MS,
  MAX_STAGGER_INDEX,
} from '../constants/limits'
import { STORY_MESSAGES } from '../constants/messages'
import { ROUTES } from '../constants/routes'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import type { MyPostsStats, PostItem, PostStatus } from '../types'
import { getApiError } from '../utils/apiError'
import { formatCount, formatDateTime, formatRelativeTime } from '../utils/format'
import { stripHtml } from '../utils/text'

type Filter = 'all' | PostStatus

const STATUS_STYLE: Record<PostStatus, string> = {
  [POST_STATUS.PUBLISHED]:
    'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30',
  [POST_STATUS.DRAFT]:
    'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700',
  [POST_STATUS.SCHEDULED]:
    'bg-sky-50 dark:bg-sky-500/15 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-500/30',
}

const STATUS_LABEL: Record<PostStatus, string> = {
  [POST_STATUS.PUBLISHED]: 'Published',
  [POST_STATUS.DRAFT]: 'Draft',
  [POST_STATUS.SCHEDULED]: 'Scheduled',
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof FiEye
  label: string
  value: number
}) {
  return (
    <div className='neo-surface rounded-2xl p-4 shadow-card flex items-center gap-3'>
      <div className='w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 flex items-center justify-center shrink-0'>
        <Icon className='w-5 h-5' />
      </div>
      <div className='min-w-0'>
        <p className='text-xl font-extrabold text-slate-900 dark:text-white leading-tight'>
          {formatCount(value)}
        </p>
        <p className='text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500 truncate'>
          {label}
        </p>
      </div>
    </div>
  )
}

function Dashboard() {
  const navigate = useNavigate()
  const [posts, setPosts] = useState<PostItem[]>([])
  const [stats, setStats] = useState<MyPostsStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)
  const [filter, setFilter] = useState<Filter>('all')
  const [busyId, setBusyId] = useState<string | null>(null)

  useDocumentMeta({ title: 'Writer dashboard' })

  useEffect(() => {
    let active = true
    api
      .getMyPosts()
      .then(({ data }) => {
        if (!active) return
        setPosts(data.results)
        setStats(data.stats)
      })
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  const totals = useMemo<MyPostsStats>(() => {
    const t: MyPostsStats = {
      total: posts.length,
      published: 0,
      draft: 0,
      scheduled: 0,
      views: 0,
      likes: 0,
      comments: 0,
    }
    for (const p of posts) {
      const s = p.status ?? POST_STATUS.PUBLISHED
      t[s] += 1
      if (s === POST_STATUS.PUBLISHED) {
        t.views += p.views ?? 0
        t.likes += p.likes?.length ?? 0
        t.comments += p.comments?.length ?? 0
      }
    }
    return t
  }, [posts])

  const shown = filter === 'all' ? posts : posts.filter((p) => (p.status ?? POST_STATUS.PUBLISHED) === filter)

  const handleUnpublish = async (post: PostItem) => {
    if (!window.confirm('Move this story back to drafts? It will no longer be public.')) return
    setBusyId(post._id)
    try {
      const { data } = await api.updatePost({ status: POST_STATUS.DRAFT }, post._id)
      setPosts((prev) => prev.map((p) => (p._id === post._id ? { ...p, ...data } : p)))
      toast.success(STORY_MESSAGES.STORY_MOVED_TO_DRAFTS)
    } catch (error) {
      toast.error(getApiError(error, STORY_MESSAGES.STORY_UNPUBLISH_FAILED))
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (post: PostItem) => {
    if (!window.confirm(`Delete “${post.title}”? This cannot be undone.`)) return
    setBusyId(post._id)
    try {
      await api.deletePost(post._id)
      setPosts((prev) => prev.filter((p) => p._id !== post._id))
      toast.success(STORY_MESSAGES.STORY_DELETED)
    } catch (error) {
      toast.error(getApiError(error, STORY_MESSAGES.STORY_DELETE_FAILED))
    } finally {
      setBusyId(null)
    }
  }

  const tabs: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: totals.total },
    { key: POST_STATUS.PUBLISHED, label: 'Published', count: totals.published },
    { key: POST_STATUS.DRAFT, label: 'Drafts', count: totals.draft },
    { key: POST_STATUS.SCHEDULED, label: 'Scheduled', count: totals.scheduled },
  ]

  return (
    <div className='space-y-8'>
      <header className='animate-fade-up flex flex-wrap items-center justify-between gap-4'>
        <div className='flex items-center gap-4'>
          <div className='w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25'>
            <FiBarChart2 className='w-6 h-6' />
          </div>
          <div>
            <h1 className='text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white'>
              Your stories
            </h1>
            <p className='text-sm text-slate-500 dark:text-zinc-400'>
              Track performance and manage drafts, scheduled and published work.
            </p>
          </div>
        </div>
        <Link
          to={ROUTES.CREATE}
          className='btn-anim btn-sheen inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/25'
        >
          <FiFeather className='w-4 h-4' />
          <span>New story</span>
        </Link>
      </header>

      <section
        aria-label='Totals'
        className='stagger grid grid-cols-2 lg:grid-cols-4 gap-4'
      >
        {loading || !stats ? (
          [...Array(DASHBOARD_STATS_SKELETON_COUNT)].map((_, i) => (
            <div key={i} className='neo-surface rounded-2xl p-4 flex items-center gap-3'>
              <Skeleton className='w-10 h-10 rounded-xl' />
              <div className='space-y-2 flex-1'>
                <Skeleton className='h-5 w-12 rounded' />
                <Skeleton className='h-3 w-16 rounded' />
              </div>
            </div>
          ))
        ) : (
          <>
            <div style={{ ['--i' as string]: 0 }}>
              <StatCard icon={FiFileText} label='Published' value={totals.published} />
            </div>
            <div style={{ ['--i' as string]: 1 }}>
              <StatCard icon={FiEye} label='Total views' value={totals.views} />
            </div>
            <div style={{ ['--i' as string]: 2 }}>
              <StatCard icon={FiHeart} label='Total likes' value={totals.likes} />
            </div>
            <div style={{ ['--i' as string]: 3 }}>
              <StatCard icon={FiMessageSquare} label='Comments' value={totals.comments} />
            </div>
          </>
        )}
      </section>

      <div
        role='tablist'
        aria-label='Filter stories by status'
        className='inline-flex flex-wrap p-1 rounded-xl bg-slate-100 dark:bg-zinc-900 border border-slate-200/70 dark:border-zinc-800'
      >
        {tabs.map((t) => (
          <button
            key={t.key}
            type='button'
            role='tab'
            aria-selected={filter === t.key}
            onClick={() => setFilter(t.key)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-semibold transition-all ${
              filter === t.key
                ? 'bg-white dark:bg-zinc-800 text-slate-900 dark:text-white shadow-sm'
                : 'text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-zinc-200'
            }`}
          >
            <span>{t.label}</span>
            <span className='text-[11px] text-slate-400 dark:text-zinc-500'>{t.count}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className='space-y-3' role='status' aria-busy='true' aria-label='Loading your stories'>
          {[...Array(DASHBOARD_LIST_SKELETON_COUNT)].map((_, i) => (
            <div key={i} className='neo-surface rounded-2xl p-4 flex gap-4'>
              <Skeleton className='w-24 h-20 rounded-xl shrink-0' />
              <div className='flex-1 space-y-2.5'>
                <Skeleton className='h-4 w-2/3 rounded' />
                <Skeleton className='h-3 w-1/3 rounded' />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className='neo-surface rounded-3xl p-10 text-center shadow-card text-sm text-slate-500 dark:text-zinc-400'>
          Your stories could not be loaded. Please try again.
        </div>
      ) : shown.length === 0 ? (
        <div className='neo-surface rounded-3xl p-10 sm:p-14 text-center shadow-card flex flex-col items-center gap-4'>
          <div className='animate-float w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center'>
            <FiFeather className='w-7 h-7' />
          </div>
          <h2 className='text-xl font-bold text-slate-900 dark:text-white'>
            {filter === 'all' ? 'You have not written anything yet' : `No ${filter} stories`}
          </h2>
          <Link
            to={ROUTES.CREATE}
            className='btn-anim btn-sheen inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600'
          >
            Write a story
          </Link>
        </div>
      ) : (
        <ul className='space-y-3'>
          {shown.map((post, index) => {
            const status = post.status ?? POST_STATUS.PUBLISHED
            const excerpt = stripHtml(post.message || '')
            const busy = busyId === post._id
            return (
              <li
                key={post._id}
                style={{ animationDelay: `${Math.min(index, MAX_STAGGER_INDEX) * DASHBOARD_ITEM_STAGGER_MS}ms` }}
                className='animate-fade-up neo-surface rounded-2xl p-4 shadow-card flex flex-col sm:flex-row gap-4'
              >
                <div className='w-full sm:w-32 h-32 sm:h-24 rounded-xl overflow-hidden bg-slate-100 dark:bg-zinc-900 shrink-0'>
                  {post.selectedFile ? (
                    <img
                      src={post.selectedFile}
                      alt=''
                      loading='lazy'
                      className='w-full h-full object-cover'
                    />
                  ) : (
                    <div className='w-full h-full bg-gradient-to-br from-indigo-500/20 via-violet-500/20 to-cyan-500/25 flex items-center justify-center text-xs font-extrabold text-indigo-600/70 dark:text-indigo-300/70'>
                      {APP_NAME}
                    </div>
                  )}
                </div>

                <div className='flex-1 min-w-0 space-y-2'>
                  <div className='flex flex-wrap items-center gap-2'>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${STATUS_STYLE[status]}`}
                    >
                      {STATUS_LABEL[status]}
                    </span>
                    {post.moderation?.at && (
                      <span className='px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-rose-50 dark:bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-500/30'>
                        Taken down by a moderator{post.moderation.reason ? `: ${post.moderation.reason}` : ''}
                      </span>
                    )}
                    {status === POST_STATUS.SCHEDULED && (
                      <span className='inline-flex items-center gap-1 text-[11px] font-medium text-sky-700 dark:text-sky-300'>
                        <FiCalendar className='w-3 h-3' />
                        {formatDateTime(post.publishAt)}
                      </span>
                    )}
                    <span className='text-[11px] text-slate-400 dark:text-zinc-500'>
                      Edited {formatRelativeTime(post.updatedAt || post.createdAt || Date.now())}
                    </span>
                  </div>

                  <h2 className='font-bold text-base sm:text-lg text-slate-900 dark:text-white leading-snug line-clamp-2'>
                    {post.title || 'Untitled'}
                  </h2>
                  {excerpt && (
                    <p className='text-sm text-slate-500 dark:text-zinc-400 line-clamp-2 break-words'>
                      {excerpt}
                    </p>
                  )}

                  {status === POST_STATUS.PUBLISHED && (
                    <p className='flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-slate-500 dark:text-zinc-400'>
                      <span className='inline-flex items-center gap-1' title='Views'>
                        <FiEye className='w-3.5 h-3.5' />
                        {formatCount(post.views)} views
                      </span>
                      <span className='inline-flex items-center gap-1' title='Likes'>
                        <FiHeart className='w-3.5 h-3.5' />
                        {formatCount(post.likes?.length)} likes
                      </span>
                      <span className='inline-flex items-center gap-1' title='Comments'>
                        <FiMessageSquare className='w-3.5 h-3.5' />
                        {formatCount(post.comments?.length)} comments
                      </span>
                    </p>
                  )}
                </div>

                <div className='flex sm:flex-col items-center sm:items-stretch justify-start gap-2 shrink-0'>
                  <button
                    type='button'
                    onClick={() => navigate(`/edit/${post._id}`)}
                    disabled={busy}
                    className='btn-anim inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 disabled:opacity-50'
                  >
                    <FiEdit3 className='w-3.5 h-3.5' />
                    <span>{status === POST_STATUS.DRAFT ? 'Continue' : 'Edit'}</span>
                  </button>
                  <Link
                    to={`/post/${post._id}`}
                    className='btn-anim inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700'
                  >
                    <FiExternalLink className='w-3.5 h-3.5' />
                    <span>{status === POST_STATUS.PUBLISHED ? 'View' : 'Preview'}</span>
                  </Link>
                  {status === POST_STATUS.PUBLISHED && (
                    <button
                      type='button'
                      onClick={() => handleUnpublish(post)}
                      disabled={busy}
                      className='btn-anim inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100 dark:hover:bg-amber-500/20 disabled:opacity-50'
                    >
                      <FiEyeOff className='w-3.5 h-3.5' />
                      <span>Unpublish</span>
                    </button>
                  )}
                  <button
                    type='button'
                    onClick={() => handleDelete(post)}
                    disabled={busy}
                    className='btn-anim inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100 dark:hover:bg-rose-500/20 disabled:opacity-50'
                  >
                    <FiTrash2 className='w-3.5 h-3.5' />
                    <span>Delete</span>
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

export default Dashboard
