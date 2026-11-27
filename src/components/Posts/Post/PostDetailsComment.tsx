import { useMemo, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiMessageSquare,
  FiSend,
  FiTrash2,
  FiLogIn,
  FiCornerDownRight,
  FiLoader,
} from 'react-icons/fi'
import TimeAgo from 'javascript-time-ago'
import en from 'javascript-time-ago/locale/en'

import * as api from '../../../api'
import { useAuthGuard } from '../../../hooks/useAuthGuard'
import { getApiError } from '../../../utils/apiError'
import type { PostComment, PostItem } from '../../../types'
import UserAvatar from '../../UserAvatar'

TimeAgo.addLocale(en)
const timeAgo = new TimeAgo('en-US')

const MAX_LENGTH = 500

interface PostDetailsCommentProps {
  post: PostItem
  onPostUpdate: (updatedPost: PostItem) => void
}

/** Legacy comments stored the author as a "Name: text" prefix instead of a field. */
function displayParts(comment: PostComment): { name: string; body: string } {
  if (comment.name) return { name: comment.name, body: comment.comment || '' }
  const raw = comment.comment || ''
  const colon = raw.indexOf(':')
  return colon !== -1
    ? { name: raw.slice(0, colon).trim() || 'Reader', body: raw.slice(colon + 1).trim() }
    : { name: 'Reader', body: raw }
}

interface ComposerProps {
  placeholder: string
  submitLabel: string
  initialValue?: string
  autoFocus?: boolean
  onSubmit: (text: string) => Promise<void>
  onCancel?: () => void
  compact?: boolean
}

function Composer({
  placeholder,
  submitLabel,
  initialValue = '',
  autoFocus,
  onSubmit,
  onCancel,
  compact,
}: ComposerProps) {
  const [text, setText] = useState(initialValue)
  const [busy, setBusy] = useState(false)

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const value = text.trim()
    if (!value || busy) return
    setBusy(true)
    try {
      await onSubmit(value)
      setText('')
    } catch {
      // The parent already told the user what went wrong; keep their text so nothing is lost.
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className='space-y-3'>
      <div className='relative'>
        <textarea
          rows={compact ? 2 : 3}
          value={text}
          maxLength={MAX_LENGTH}
          autoFocus={autoFocus}
          onChange={(e) => setText(e.target.value)}
          required
          aria-label={placeholder}
          placeholder={placeholder}
          className='w-full rounded-2xl border border-slate-200 dark:border-zinc-700/80 bg-white/80 dark:bg-zinc-900/70 p-4 pb-7 text-sm text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 resize-y transition-all duration-200'
        />
        <span className='absolute bottom-2.5 right-3.5 font-mono text-[11px] text-slate-400 dark:text-zinc-500'>
          {text.length}/{MAX_LENGTH}
        </span>
      </div>
      <div className='flex justify-end gap-2'>
        {onCancel && (
          <button
            type='button'
            onClick={onCancel}
            className='px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors'
          >
            Cancel
          </button>
        )}
        <button
          type='submit'
          disabled={busy || !text.trim()}
          className='btn-anim btn-sheen inline-flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-sm shadow-indigo-500/20 disabled:opacity-60 disabled:cursor-not-allowed'
        >
          {busy ? <FiLoader className='w-4 h-4 animate-spin' /> : <FiSend className='w-4 h-4' />}
          <span>{submitLabel}</span>
        </button>
      </div>
    </form>
  )
}

function PostDetailsComment({ post, onPostUpdate }: PostDetailsCommentProps) {
  const { user, guard } = useAuthGuard()
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const comments = useMemo(() => post.comments || [], [post.comments])

  // Group replies under their top-level comment, oldest first.
  const { topLevel, repliesByParent } = useMemo(() => {
    const byParent = new Map<string, PostComment[]>()
    const top: PostComment[] = []
    for (const c of comments) {
      if (c.parentId) {
        byParent.set(c.parentId, [...(byParent.get(c.parentId) ?? []), c])
      } else {
        top.push(c)
      }
    }
    return { topLevel: top, repliesByParent: byParent }
  }, [comments])

  const submit = async (text: string, parentId?: string) => {
    if (!guard('join the conversation')) throw new Error('not signed in')
    try {
      const { data } = await api.addComment(post._id, text, parentId)
      onPostUpdate(data)
      setReplyingTo(null)
    } catch (error) {
      toast.error(getApiError(error, 'Could not post your comment'))
      throw error
    }
  }

  const handleDelete = async (comment: PostComment) => {
    if (!comment._id || !guard()) return
    const hasReplies = (repliesByParent.get(comment._id)?.length ?? 0) > 0
    const message = hasReplies
      ? 'Delete this comment and its replies?'
      : 'Delete this comment?'
    if (!window.confirm(message)) return
    setDeletingId(comment._id)
    try {
      const { data } = await api.deleteComment(post._id, comment._id)
      onPostUpdate(data)
    } catch (error) {
      toast.error(getApiError(error, 'Could not delete the comment'))
    } finally {
      setDeletingId(null)
    }
  }

  const renderComment = (comment: PostComment, isReply: boolean) => {
    const { name, body } = displayParts(comment)
    const canDelete =
      Boolean(user) &&
      (comment.creator === user?.result._id || post.creator === user?.result._id)
    const isPostAuthor = comment.creator === post.creator
    const id = comment._id || ''

    return (
      <div
        key={id || `${comment.createdAt}-${name}`}
        className='group rounded-2xl border border-slate-200/70 dark:border-zinc-800/80 bg-white/60 dark:bg-zinc-900/50 p-4 transition-colors hover:border-indigo-200 dark:hover:border-zinc-700'
      >
        <div className='flex items-start justify-between gap-3'>
          <div className='flex items-start gap-3 min-w-0'>
            <UserAvatar
              name={name}
              src={comment.creator === user?.result._id ? user?.result.avatar : undefined}
              className='w-8 h-8 text-xs mt-0.5'
            />
            <div className='min-w-0 space-y-1'>
              <div className='flex items-center gap-2 flex-wrap'>
                <Link
                  to={`/profile/${comment.creator}`}
                  className='text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors'
                >
                  {name}
                </Link>
                {isPostAuthor && (
                  <span className='px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wide bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300'>
                    Author
                  </span>
                )}
                {comment.createdAt && (
                  <span className='text-[11px] text-slate-400 dark:text-zinc-500'>
                    {timeAgo.format(new Date(comment.createdAt))}
                  </span>
                )}
              </div>
              <p className='text-sm text-slate-700 dark:text-zinc-300 leading-relaxed break-words whitespace-pre-line'>
                {body}
              </p>
              {id && (
                <button
                  type='button'
                  onClick={() => setReplyingTo(replyingTo === id ? null : id)}
                  className='inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors'
                >
                  <FiCornerDownRight className='w-3.5 h-3.5' />
                  <span>Reply</span>
                </button>
              )}
            </div>
          </div>

          {canDelete && id && (
            <button
              type='button'
              onClick={() => handleDelete(comment)}
              disabled={deletingId === id}
              title='Delete comment'
              aria-label={`Delete comment by ${name}`}
              className='p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 lg:opacity-0 group-hover:lg:opacity-100 focus-visible:lg:opacity-100 transition-all shrink-0 disabled:opacity-50'
            >
              <FiTrash2 className='w-4 h-4' />
            </button>
          )}
        </div>

        {replyingTo === id && id && (
          <div className='mt-3 ml-11'>
            <Composer
              compact
              autoFocus
              placeholder={`Reply to ${name}...`}
              submitLabel='Reply'
              initialValue={isReply ? `@${name} ` : ''}
              onSubmit={(text) => submit(text, id)}
              onCancel={() => setReplyingTo(null)}
            />
          </div>
        )}
      </div>
    )
  }

  return (
    <section
      id='comments'
      aria-labelledby='comments-heading'
      className='neo-surface rounded-3xl p-6 sm:p-8 shadow-card space-y-6 scroll-mt-24'
    >
      <div className='flex items-center justify-between'>
        <h2
          id='comments-heading'
          className='text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5'
        >
          <FiMessageSquare className='w-5 h-5 text-indigo-500' />
          <span>Discussion</span>
          <span className='px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300'>
            {comments.length}
          </span>
        </h2>
      </div>

      {user ? (
        <Composer
          placeholder='Share your thoughts on this story...'
          submitLabel='Post Comment'
          onSubmit={(text) => submit(text)}
        />
      ) : (
        <div className='rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/50 p-4 flex flex-col sm:flex-row items-center justify-between gap-3'>
          <p className='text-sm text-slate-600 dark:text-zinc-400'>
            Sign in to Neo Blogs to join the conversation.
          </p>
          <Link
            to='/auth'
            state={{ from: `/post/${post._id}#comments` }}
            className='btn-anim inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shrink-0'
          >
            <FiLogIn className='w-3.5 h-3.5' />
            <span>Sign In</span>
          </Link>
        </div>
      )}

      {topLevel.length > 0 ? (
        <div className='space-y-3 pt-2'>
          {topLevel.map((comment) => {
            const replies = (comment._id && repliesByParent.get(comment._id)) || []
            return (
              <div key={comment._id || comment.createdAt} className='space-y-2.5'>
                {renderComment(comment, false)}
                {replies.length > 0 && (
                  <div className='ml-5 sm:ml-10 pl-3 sm:pl-4 border-l-2 border-slate-200/80 dark:border-zinc-800 space-y-2.5'>
                    {replies.map((reply) => renderComment(reply, true))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ) : (
        <p className='text-sm text-slate-400 dark:text-zinc-500 text-center py-4'>
          No comments yet. Start the discussion above!
        </p>
      )}
    </section>
  )
}

export default PostDetailsComment
