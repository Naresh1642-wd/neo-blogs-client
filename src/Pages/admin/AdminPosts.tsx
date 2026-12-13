import { useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FiEye, FiEyeOff, FiHeart, FiMessageSquare, FiRotateCcw, FiTrash2 } from 'react-icons/fi'

import * as api from '../../api'
import ActionDialog from '../../components/admin/ActionDialog'
import { can } from '../../components/admin/AdminLayout'
import {
  Badge,
  Pager,
  SearchBox,
  StateRow,
  Toolbar,
  actionBtn,
  formatDate,
  tableClass,
  tableWrap,
  tdClass,
  thClass,
  useAdminQuery,
  useDebounced,
} from '../../components/admin/adminUi'
import Select from '../../components/ui/Select'
import { ADMIN_PERMISSIONS, POST_STATUS } from '../../constants/domain'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import type { AdminMe, AdminPostRow } from '../../types'
import { getApiError } from '../../utils/apiError'
import { formatCount } from '../../utils/format'

type Filter = 'all' | 'published' | 'draft' | 'scheduled' | 'moderated'
type Pending = { kind: 'unpublish' | 'restore' | 'delete'; post: AdminPostRow } | null

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All stories' },
  { value: POST_STATUS.PUBLISHED, label: 'Published' },
  { value: POST_STATUS.DRAFT, label: 'Drafts' },
  { value: POST_STATUS.SCHEDULED, label: 'Scheduled' },
  { value: 'moderated', label: 'Taken down' },
]

function StatusCell({ post }: { post: AdminPostRow }) {
  return (
    <div className='flex flex-wrap gap-1'>
      {post.status === POST_STATUS.PUBLISHED && <Badge tone='green'>Published</Badge>}
      {post.status === POST_STATUS.DRAFT && <Badge tone='slate'>Draft</Badge>}
      {post.status === POST_STATUS.SCHEDULED && <Badge tone='sky'>Scheduled</Badge>}
      {post.moderation?.at && (
        <span title={`By ${post.moderation.by ?? 'a moderator'}: ${post.moderation.reason ?? ''}`}>
          <Badge tone='red'>Taken down</Badge>
        </span>
      )}
    </div>
  )
}

function AdminPosts() {
  const me = useOutletContext<AdminMe>()
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState<Pending>(null)
  const q = useDebounced(search.trim())

  useDocumentMeta({ title: 'Stories · Admin' })

  const { data, loading, error, reload } = useAdminQuery(
    () => api.adminListPosts({ q, status: filter === 'all' ? '' : filter, page }).then((r) => r.data),
    JSON.stringify([q, filter, page])
  )

  const confirm = async (reason: string) => {
    if (!pending) return
    const { kind, post } = pending
    try {
      if (kind === 'unpublish') await api.adminUnpublishPost(post._id, reason)
      if (kind === 'restore') await api.adminRestorePost(post._id)
      if (kind === 'delete') await api.adminDeletePost(post._id, reason)
      toast.success(
        kind === 'unpublish' ? 'Story taken down. The author was notified.' : kind === 'restore' ? 'Story restored' : 'Story deleted'
      )
      setPending(null)
      reload()
    } catch (err) {
      toast.error(getApiError(err, 'That action failed'))
    }
  }

  const dialog = pending && {
    unpublish: {
      title: `Take down “${pending.post.title}”?`,
      description: 'It moves to the author’s drafts and they cannot republish it until a moderator restores it. The author is emailed your reason.',
      confirmLabel: 'Take down',
      danger: true,
      reason: 'required' as const,
    },
    restore: {
      title: `Restore “${pending.post.title}”?`,
      description: `It returns to how it was before the takedown${pending.post.moderation?.reason ? ` (taken down for: ${pending.post.moderation.reason})` : ''}.`,
      confirmLabel: 'Restore',
    },
    delete: {
      title: `Delete “${pending.post.title}” permanently?`,
      description: 'The story, its comments and likes are removed for good. The author is emailed your reason.',
      confirmLabel: 'Delete story',
      danger: true,
      reason: 'required' as const,
    },
  }[pending.kind]

  return (
    <div className='space-y-4'>
      <Toolbar>
        <SearchBox value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder='Search by title or author' />
        <Select label='Filter by status' value={filter} options={FILTERS} onChange={(v) => { setFilter(v); setPage(1) }} className='w-44' />
        {data && <span className='text-sm text-slate-500 dark:text-zinc-400'>{data.total} stories</span>}
      </Toolbar>

      <div className={tableWrap}>
        <table className={tableClass}>
          <thead>
            <tr>
              <th className={thClass}>Story</th>
              <th className={thClass}>Status</th>
              <th className={thClass}>Engagement</th>
              <th className={thClass}>Date</th>
              <th className={`${thClass} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <StateRow colSpan={5}>Loading stories...</StateRow>
            ) : error ? (
              <StateRow colSpan={5}>Stories could not be loaded.</StateRow>
            ) : data && data.results.length === 0 ? (
              <StateRow colSpan={5}>No stories match.</StateRow>
            ) : (
              data?.results.map((post) => {
                const moderated = Boolean(post.moderation?.at)
                return (
                  <tr key={post._id} className='hover:bg-slate-50/70 dark:hover:bg-zinc-800/40'>
                    <td className={`${tdClass} max-w-xs`}>
                      <Link to={`/post/${post._id}`} className='block font-semibold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 truncate'>
                        {post.title}
                      </Link>
                      <Link to={`/profile/${post.creator}`} className='text-xs text-slate-500 dark:text-zinc-400 hover:underline'>
                        by {post.name}
                      </Link>
                    </td>
                    <td className={tdClass}>
                      <StatusCell post={post} />
                    </td>
                    <td className={`${tdClass} whitespace-nowrap text-xs text-slate-500 dark:text-zinc-400`}>
                      <span className='inline-flex items-center gap-1 mr-3'><FiEye className='w-3.5 h-3.5' />{formatCount(post.views)}</span>
                      <span className='inline-flex items-center gap-1 mr-3'><FiHeart className='w-3.5 h-3.5' />{formatCount(post.likesCount)}</span>
                      <span className='inline-flex items-center gap-1'><FiMessageSquare className='w-3.5 h-3.5' />{formatCount(post.commentsCount)}</span>
                    </td>
                    <td className={`${tdClass} whitespace-nowrap text-slate-500 dark:text-zinc-400`}>{formatDate(post.createdAt)}</td>
                    <td className={`${tdClass} text-right`}>
                      <div className='inline-flex flex-wrap justify-end gap-1.5'>
                        {can(me, ADMIN_PERMISSIONS.POSTS_MODERATE) &&
                          (moderated ? (
                            <button type='button' onClick={() => setPending({ kind: 'restore', post })} className={`${actionBtn} text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-500/10 hover:bg-emerald-100`}>
                              <FiRotateCcw className='w-3.5 h-3.5' /> Restore
                            </button>
                          ) : (
                            post.status !== POST_STATUS.DRAFT && (
                              <button type='button' onClick={() => setPending({ kind: 'unpublish', post })} className={`${actionBtn} text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-500/10 hover:bg-amber-100`}>
                                <FiEyeOff className='w-3.5 h-3.5' /> Take down
                              </button>
                            )
                          ))}
                        {can(me, ADMIN_PERMISSIONS.POSTS_DELETE) && (
                          <button type='button' onClick={() => setPending({ kind: 'delete', post })} className={`${actionBtn} text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100`}>
                            <FiTrash2 className='w-3.5 h-3.5' /> Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                )
              })
            )}
          </tbody>
        </table>
      </div>

      {data && <Pager page={data.page} total={data.total} pageSize={data.pageSize} onChange={setPage} />}

      <ActionDialog
        open={Boolean(pending)}
        title={dialog?.title ?? ''}
        description={dialog?.description}
        confirmLabel={dialog?.confirmLabel ?? 'Confirm'}
        danger={dialog && 'danger' in dialog ? dialog.danger : false}
        reason={dialog && 'reason' in dialog ? dialog.reason : undefined}
        onConfirm={confirm}
        onClose={() => setPending(null)}
      />
    </div>
  )
}

export default AdminPosts
