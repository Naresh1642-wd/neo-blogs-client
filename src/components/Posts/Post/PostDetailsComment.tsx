import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'react-toastify'
import { FiMessageSquare, FiSend, FiTrash2, FiLogIn } from 'react-icons/fi'
import TimeAgo from 'javascript-time-ago'
import en from 'javascript-time-ago/locale/en'

import { updatePost } from '../../../services/posts'
import { checkUserToken } from '../../../services/checkUserToken'
import { logUserOut } from '../../../slices/authSlice'
import { useAppDispatch } from '../../../store/hooks'
import type { AuthUser, PostComment, PostItem } from '../../../types'

TimeAgo.addLocale(en)
const timeAgo = new TimeAgo('en-US')

interface PostDetailsCommentProps {
  user: AuthUser | null
  id: string
  post: PostItem
  onPostUpdate?: (updatedPost: PostItem) => void
  handleCommentDel: (comment: PostComment) => void
}

function PostDetailsComment({
  user,
  id,
  post,
  onPostUpdate,
  handleCommentDel,
}: PostDetailsCommentProps) {
  const [formData, setFormData] = useState('')
  const dispatch = useAppDispatch()
  const comments = post.comments || []

  const handleOnSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!user) {
      toast.error('You are not Logged In!')
      return
    }
    if (!checkUserToken()) {
      toast.info('Session Expired!')
      dispatch(logUserOut())
      return
    }
    if (!formData.trim()) return

    const newComment: PostComment = {
      creator: user.result._id,
      comment: `${user.result.name}: ${formData.trim()}`,
      createdAt: new Date().toISOString(),
    }

    const updatedPost: PostItem = {
      ...post,
      comments: [...comments, newComment],
    }

    onPostUpdate?.(updatedPost)
    dispatch(updatePost(updatedPost, id))
    setFormData('')
  }

  return (
    <section className='neo-surface rounded-3xl p-6 sm:p-8 shadow-card space-y-6'>
      <div className='flex items-center justify-between'>
        <h2 className='text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5'>
          <FiMessageSquare className='w-5 h-5 text-indigo-500' />
          <span>Discussion</span>
          <span className='px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300'>
            {comments.length}
          </span>
        </h2>
      </div>

      {/* Comment Composer */}
      {user ? (
        <form onSubmit={handleOnSubmit} className='space-y-3'>
          <div className='relative'>
            <textarea
              name='comment'
              rows={3}
              value={formData}
              maxLength={100}
              onChange={(e) => setFormData(e.target.value)}
              required
              placeholder='Share your thoughts on this story...'
              className='w-full rounded-2xl border border-slate-200 dark:border-zinc-700/80 bg-white/80 dark:bg-zinc-900/70 p-4 text-sm text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 resize-y transition-all'
            />
            <span className='absolute bottom-3 right-3 font-mono text-[11px] text-slate-400 dark:text-zinc-500'>
              {formData.length}/100
            </span>
          </div>
          <div className='flex justify-end'>
            <button
              type='submit'
              className='inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-sm shadow-indigo-500/20 transition-all'
            >
              <FiSend className='w-4 h-4' />
              <span>Post Comment</span>
            </button>
          </div>
        </form>
      ) : (
        <div className='rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-900/50 p-4 flex flex-col sm:flex-row items-center justify-between gap-3'>
          <p className='text-sm text-slate-600 dark:text-zinc-400'>
            Sign in to Neo Blogs to join the conversation.
          </p>
          <Link
            to='/auth'
            className='inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 transition-all shrink-0'
          >
            <FiLogIn className='w-3.5 h-3.5' />
            <span>Sign In</span>
          </Link>
        </div>
      )}

      {/* Comments List */}
      {comments.length > 0 ? (
        <div className='space-y-3 pt-2'>
          {comments.map((comment, index) => {
            const rawText = comment.comment || ''
            const colonIndex = rawText.indexOf(':')
            const authorName =
              colonIndex !== -1 ? rawText.slice(0, colonIndex).trim() : 'Reader'
            const commentBody =
              colonIndex !== -1 ? rawText.slice(colonIndex + 1).trim() : rawText

            return (
              <div
                key={comment._id || index}
                className='group rounded-2xl border border-slate-200/70 dark:border-zinc-800/80 bg-white/60 dark:bg-zinc-900/50 p-4 flex items-start justify-between gap-3 transition-colors hover:border-indigo-200 dark:hover:border-zinc-700'
              >
                <div className='flex items-start gap-3 min-w-0'>
                  <div className='w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5'>
                    {authorName.charAt(0).toUpperCase() || 'R'}
                  </div>
                  <div className='min-w-0 space-y-1'>
                    <div className='flex items-center gap-2 flex-wrap'>
                      <span className='text-sm font-bold text-slate-900 dark:text-white'>
                        {authorName}
                      </span>
                      {comment.createdAt && (
                        <span className='text-[11px] text-slate-400 dark:text-zinc-500'>
                          {timeAgo.format(new Date(comment.createdAt))}
                        </span>
                      )}
                    </div>
                    <p className='text-sm text-slate-700 dark:text-zinc-300 leading-relaxed break-words'>
                      {commentBody}
                    </p>
                  </div>
                </div>

                {user && comment.creator === user.result?._id && (
                  <button
                    type='button'
                    onClick={() => handleCommentDel(comment)}
                    title='Delete comment'
                    aria-label='Delete comment'
                    className='p-2 rounded-lg text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-500/10 lg:opacity-0 group-hover:lg:opacity-100 transition-all shrink-0'
                  >
                    <FiTrash2 className='w-4 h-4' />
                  </button>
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
