import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FiCornerDownRight, FiTrash2 } from 'react-icons/fi'

import * as api from '../../api'
import ActionDialog from '../../components/admin/ActionDialog'
import {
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
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import type { AdminCommentRow } from '../../types'
import { getApiError } from '../../utils/apiError'

/** Legacy comments stored the author as a "Name: text" prefix. */
function parts(row: AdminCommentRow) {
  if (row.name) return { name: row.name, body: row.comment }
  const i = row.comment.indexOf(':')
  return i > -1 ? { name: row.comment.slice(0, i), body: row.comment.slice(i + 1).trim() } : { name: 'Reader', body: row.comment }
}

function AdminComments() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [pending, setPending] = useState<AdminCommentRow | null>(null)
  const q = useDebounced(search.trim())

  useDocumentMeta({ title: 'Comments · Admin' })

  const { data, loading, error, reload } = useAdminQuery(
    () => api.adminListComments({ q, page }).then((r) => r.data),
    JSON.stringify([q, page])
  )

  const confirm = async (reason: string) => {
    if (!pending) return
    try {
      await api.adminDeleteComment(pending.postId, pending.commentId, reason)
      toast.success('Comment deleted')
      setPending(null)
      reload()
    } catch (err) {
      toast.error(getApiError(err, 'Could not delete the comment'))
    }
  }

  return (
    <div className='space-y-4'>
      <Toolbar>
        <SearchBox value={search} onChange={(v) => { setSearch(v); setPage(1) }} placeholder='Search comment text or author' />
        {data && <span className='text-sm text-slate-500 dark:text-zinc-400'>{data.total} comments, newest first</span>}
      </Toolbar>

      <div className={tableWrap}>
        <table className={tableClass}>
          <thead>
            <tr>
              <th className={thClass}>Comment</th>
              <th className={thClass}>On story</th>
              <th className={thClass}>Posted</th>
              <th className={`${thClass} text-right`}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading && !data ? (
              <StateRow colSpan={4}>Loading comments...</StateRow>
            ) : error ? (
              <StateRow colSpan={4}>Comments could not be loaded.</StateRow>
            ) : data && data.results.length === 0 ? (
              <StateRow colSpan={4}>No comments match.</StateRow>
            ) : (
              data?.results.map((row) => {
                const { name, body } = parts(row)
                return (
                  <tr key={row.commentId} className='hover:bg-slate-50/70 dark:hover:bg-zinc-800/40'>
                    <td className={`${tdClass} max-w-md`}>
                      <p className='text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-1'>
                        {row.parentId && <FiCornerDownRight className='w-3 h-3 text-slate-400' aria-label='Reply' />}
                        <Link to={`/profile/${row.creator}`} className='hover:underline'>{name}</Link>
                      </p>
                      <p className='text-sm text-slate-600 dark:text-zinc-300 break-words line-clamp-3'>{body}</p>
                    </td>
                    <td className={`${tdClass} max-w-[14rem]`}>
                      <Link to={`/post/${row.postId}#comments`} className='text-sm text-indigo-600 dark:text-indigo-400 hover:underline line-clamp-2'>
                        {row.postTitle}
                      </Link>
                    </td>
                    <td className={`${tdClass} whitespace-nowrap text-slate-500 dark:text-zinc-400`}>{formatDate(row.createdAt)}</td>
                    <td className={`${tdClass} text-right`}>
                      <button type='button' onClick={() => setPending(row)} className={`${actionBtn} text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-500/10 hover:bg-rose-100`}>
                        <FiTrash2 className='w-3.5 h-3.5' /> Delete
                      </button>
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
        title='Delete this comment?'
        description='Replies to it are removed too. This cannot be undone.'
        confirmLabel='Delete comment'
        danger
        reason='optional'
        onConfirm={confirm}
        onClose={() => setPending(null)}
      />
    </div>
  )
}

export default AdminComments
