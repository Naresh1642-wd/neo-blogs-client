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
import { deletePost, updatePost } from '../../../services/posts'
import { logUserOut } from '../../../slices/authSlice'
import { checkUserToken } from '../../../services/checkUserToken'
import { stripHtml } from '../../../utils/uploadImage'
import { useAppDispatch, useAppSelector } from '../../../store/hooks'
import type { PostItem } from '../../../types'
import ImageWithSkeleton from '../../Skeletons/ImageWithSkeleton'

TimeAgo.addLocale(en)
const timeAgo = new TimeAgo('en-US')

function estimateReadTime(text = ''): string {
  const clean = stripHtml(text)
  const words = clean.split(/\s+/).filter(Boolean).length
  const mins = Math.max(1, Math.ceil(words / 180))
  return `${mins} min read`
}

interface PostProps {
  post: PostItem
}

function Post({ post }: PostProps) {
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
  } = post
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { user } = useAppSelector((state) => state.auth)

  const isAuthor = Boolean(user && user.result?._id === creator)
  const isLiked = Boolean(
    user && likes.length > 0 && likes.includes(user.result?._id)
  )
  const excerpt = stripHtml(message)

  const handleOnLike = () => {
    if (!user) {
      toast.error('You are not Logged In!')
      return
    }

    if (!checkUserToken()) {
      toast.info('Session Expired!')
      dispatch(logUserOut())
      return
    }

    const existingLike = likes.filter((like) => like === user.result._id)
    const updatedPost: PostItem =
      existingLike.length === 0
        ? { ...post, likes: [...likes, user.result._id] }
        : {
            ...post,
            likes: likes.filter((like) => like !== user.result._id),
          }

    dispatch(updatePost(updatedPost, post._id))
  }

  const handleEdit = () => {
    dispatch(setEditPost(post))
    navigate(`/edit/${post._id}`)
  }

  const handleDelete = () => {
    if (!checkUserToken()) {
      toast.info('Session Expired!')
      dispatch(logUserOut())
      return
    }
    dispatch(deletePost(post._id))
    toast.success('Deleted Successfully!')
  }

  return (
    <article className='group neo-surface rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-all duration-300 flex flex-col'>
      {/* Cover Media */}
      <div className='relative w-full h-52 overflow-hidden bg-slate-100 dark:bg-zinc-900 postImage'>
        <Link to={`/post/${post._id}`} className='block w-full h-full'>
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
                <button
                  key={index}
                  type='button'
                  onClick={() =>
                    navigate(
                      `/posts?page=1&title=none&tags=${encodeURIComponent(tag)}`
                    )
                  }
                  className='inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-500/30 hover:bg-indigo-100 dark:hover:bg-indigo-500/30 transition-colors'
                >
                  #{tag}
                </button>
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
          <div className='flex items-center gap-2.5 min-w-0'>
            <div className='w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-cyan-500 text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-sm'>
              {name?.charAt(0).toUpperCase() || 'A'}
            </div>
            <div className='min-w-0'>
              <p className='text-xs font-semibold text-slate-800 dark:text-zinc-200 truncate'>
                {name}
              </p>
              <p className='text-[11px] text-slate-400 dark:text-zinc-500 truncate'>
                {createdAt ? timeAgo.format(new Date(createdAt)) : 'Recently'}
              </p>
            </div>
          </div>

          {/* Engagement & Read */}
          <div className='flex items-center gap-2 shrink-0'>
            <button
              type='button'
              onClick={handleOnLike}
              title={isLiked ? 'Unlike' : 'Like'}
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
              to={`/post/${post._id}`}
              title='Comments'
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
