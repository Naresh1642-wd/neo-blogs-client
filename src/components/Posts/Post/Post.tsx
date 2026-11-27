import {
  FiHeart,
  FiMessageSquare,
  FiEdit3,
  FiTrash2,
  FiArrowUpRight,
  FiClock,
} from 'react-icons/fi'
import { FaHeart } from 'react-icons/fa'
import TimeAgo from 'javascript-time-ago'
import en from 'javascript-time-ago/locale/en'
import { Link, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

import { setEditPost } from '../../../slices/postsSlice'
import { deletePost, toggleLike } from '../../../services/posts'
import { stripHtml } from '../../../utils/uploadImage'
import { estimateReadTime } from '../../../utils/format'
import { getApiError } from '../../../utils/apiError'
import { useAuthGuard } from '../../../hooks/useAuthGuard'
import { useAppDispatch } from '../../../store/hooks'
import type { PostItem } from '../../../types'
import ImageWithSkeleton from '../../Skeletons/ImageWithSkeleton'
import UserAvatar from '../../UserAvatar'
import BookmarkButton from '../../Post/BookmarkButton'

TimeAgo.addLocale(en)
const timeAgo = new TimeAgo('en-US')

interface PostProps {
  post: PostItem
  /** Position in the grid, used to stagger the entrance animation */
  index?: number
  /** For lists kept in local state: called with the updated post after a like. */
  onChange?: (post: PostItem) => void
  /** For lists kept in local state: called after the author deletes the post. */
  onDeleted?: (postId: string) => void
  /** Called after the viewer saves or un-saves the post. */
  onBookmarkToggled?: (postId: string, saved: boolean) => void
}

function Post({ post, index = 0, onChange, onDeleted, onBookmarkToggled }: PostProps) {
  const {
    createdAt,
    creator,
    name,
    likes = [],
    comments = [],
    message = '',
    selectedFile,
    tags = [],
    title = '',
    authorAvatar,
  } = post
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { user, guard } = useAuthGuard()

  const isAuthor = Boolean(user && user.result?._id === creator)
  const isLiked = Boolean(
    user && likes.length > 0 && likes.includes(user.result?._id)
  )
  const excerpt = stripHtml(message)

  const handleOnLike = async () => {
    if (!guard('like stories')) return
    try {
      const updated = await dispatch(toggleLike(post._id))
      onChange?.(updated)
    } catch (error) {
      toast.error(getApiError(error, 'Could not update your like'))
    }
  }

  const handleEdit = () => {
    dispatch(setEditPost(post))
    navigate(`/edit/${post._id}`)
  }

  const handleDelete = async () => {
    if (!guard()) return
    if (!window.confirm('Delete this story? This cannot be undone.')) return
    try {
      await dispatch(deletePost(post._id))
      onDeleted?.(post._id)
      toast.success('Deleted Successfully!')
    } catch (error) {
      toast.error(getApiError(error, 'Could not delete this story'))
    }
  }

  return (
    <article
      style={{ animationDelay: `${Math.min(index, 8) * 70}ms` }}
      className='group animate-fade-up neo-surface rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-[transform,box-shadow] duration-300 flex flex-col'
    >
      {/* Cover Media */}
      <div className='relative w-full h-52 overflow-hidden bg-slate-100 dark:bg-zinc-900 postImage'>
        <Link
          to={`/post/${post._id}`}
          className='block w-full h-full'
          aria-label={`Read ${title}`}
          tabIndex={-1}
        >
          {selectedFile && selectedFile !== '' ? (
            <ImageWithSkeleton
              alt={title || 'Post cover'}
              loading='lazy'
              src={selectedFile}
              className='w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500'
            />
          ) : (
            <div className='w-full h-full bg-gradient-to-br from-indigo-500/20 via-violet-500/20 to-cyan-500/25 dark:from-indigo-500/25 dark:via-violet-900/30 dark:to-cyan-900/25 flex items-center justify-center'>
              <div className='flex flex-col items-center gap-1.5 text-indigo-600/70 dark:text-indigo-300/70'>
                <span className='text-2xl font-extrabold tracking-tight'>
                  Neo Blogs
                </span>
                <span className='text-[11px] font-medium uppercase tracking-widest opacity-75'>
                  Story
                </span>
              </div>
            </div>
          )}
          <div className='absolute inset-0 bg-cardGradient opacity-50 group-hover:opacity-65 transition-opacity pointer-events-none' />
        </Link>

        {/* Read time badge */}
        <span className='absolute bottom-3 left-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-900/70 text-white backdrop-blur-md'>
          <FiClock className='w-3 h-3' />
          <span>{estimateReadTime(message)}</span>
        </span>

        {/* Save for later */}
        <div className='absolute top-3 left-3 z-10'>
          <BookmarkButton
            postId={post._id}
            onToggled={(saved) => onBookmarkToggled?.(post._id, saved)}
          />
        </div>

        {/* Author Quick Actions */}
        {isAuthor && (
          <div className='absolute top-3 right-3 flex items-center gap-1.5 z-10'>
            <button
              type='button'
              onClick={handleEdit}
              title='Edit post'
              aria-label='Edit post'
              className='w-8 h-8 rounded-full bg-white/90 dark:bg-zinc-900/90 text-slate-700 dark:text-zinc-200 hover:text-indigo-600 dark:hover:text-indigo-400 shadow-sm backdrop-blur-md flex items-center justify-center transition-transform hover:scale-110'
            >
              <FiEdit3 className='w-3.5 h-3.5' />
            </button>
            <button
              type='button'
              onClick={handleDelete}
              title='Delete post'
              aria-label='Delete post'
              className='w-8 h-8 rounded-full bg-white/90 dark:bg-zinc-900/90 text-slate-700 dark:text-zinc-200 hover:text-rose-600 dark:hover:text-rose-400 shadow-sm backdrop-blur-md flex items-center justify-center transition-transform hover:scale-110'
            >
              <FiTrash2 className='w-3.5 h-3.5' />
            </button>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className='p-5 flex-1 flex flex-col justify-between gap-4'>
        <div className='space-y-2.5'>
          {/* Tags */}
          {tags.length > 0 && (
            <div className='flex items-center gap-1.5 flex-wrap'>
              {tags.slice(0, 3).map((tag, index) => (
                <Link
                  key={index}
                  to={`/tag/${encodeURIComponent(tag)}`}
                  className='inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-500/30 hover:bg-indigo-100 dark:hover:bg-indigo-500/30 transition-colors'
                >
                  #{tag}
                </Link>
              ))}
              {tags.length > 3 && (
                <span className='text-[11px] font-semibold text-slate-400 dark:text-zinc-500'>
                  +{tags.length - 3}
                </span>
              )}
            </div>
          )}

          {/* Title */}
          <Link to={`/post/${post._id}`} className='block group/title'>
            <h3 className='font-bold text-lg leading-snug text-slate-900 dark:text-white group-hover/title:text-indigo-600 dark:group-hover/title:text-indigo-400 transition-colors line-clamp-2'>
              {title}
            </h3>
          </Link>

          {/* Excerpt */}
          <p className='text-sm text-slate-600 dark:text-zinc-400 leading-relaxed line-clamp-3 break-words'>
            {excerpt || 'Read this story on Neo Blogs...'}
          </p>
        </div>

        {/* Footer */}
        <div className='pt-3.5 border-t border-slate-200/70 dark:border-zinc-800/80 flex items-center justify-between gap-2'>
          {/* Author */}
          <Link
            to={`/profile/${creator}`}
            className='flex items-center gap-2.5 min-w-0 group/author'
            aria-label={`View ${name}'s profile`}
          >
            <UserAvatar name={name} src={authorAvatar} className='w-8 h-8 text-xs' />
            <div className='min-w-0'>
              <p className='text-xs font-semibold text-slate-800 dark:text-zinc-200 truncate group-hover/author:text-indigo-600 dark:group-hover/author:text-indigo-400 transition-colors'>
                {name}
              </p>
              <p className='text-[11px] text-slate-400 dark:text-zinc-500 truncate'>
                {createdAt ? timeAgo.format(new Date(createdAt)) : 'Recently'}
              </p>
            </div>
          </Link>

          {/* Engagement & Read */}
          <div className='flex items-center gap-2 shrink-0'>
            <button
              type='button'
              onClick={handleOnLike}
              title={isLiked ? 'Unlike' : 'Like'}
              aria-pressed={isLiked}
              aria-label={`${isLiked ? 'Unlike' : 'Like'} (${likes.length} likes)`}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition-all ${
                isLiked
                  ? 'bg-rose-50 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/30'
                  : 'bg-slate-50 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border-slate-200 dark:border-zinc-800 hover:border-rose-300 hover:text-rose-600 dark:hover:text-rose-400'
              }`}
            >
              {isLiked ? (
                <FaHeart className='w-3 h-3 text-rose-500' />
              ) : (
                <FiHeart className='w-3 h-3' />
              )}
              <span>{likes.length}</span>
            </button>

            <Link
              to={`/post/${post._id}#comments`}
              title='Comments'
              aria-label={`${comments.length} comments`}
              className='inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-50 dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 border border-slate-200 dark:border-zinc-800 hover:border-indigo-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors'
            >
              <FiMessageSquare className='w-3 h-3' />
              <span>{comments.length}</span>
            </Link>

            <Link
              to={`/post/${post._id}`}
              aria-label={`Read ${title}`}
              className='w-7 h-7 rounded-full flex items-center justify-center text-slate-400 dark:text-zinc-500 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition-colors'
            >
              <FiArrowUpRight className='w-4 h-4' />
            </Link>
          </div>
        </div>
      </div>
    </article>
  )
}

export default Post
