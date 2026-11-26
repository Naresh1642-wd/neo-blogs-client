import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import DOMPurify from 'dompurify'
import TimeAgo from 'javascript-time-ago'
import en from 'javascript-time-ago/locale/en'
import {
  FiArrowLeft,
  FiHeart,
  FiClock,
  FiCalendar,
  FiEdit3,
} from 'react-icons/fi'
import { FaHeart } from 'react-icons/fa'
import { toast } from 'react-toastify'

import { setLoading } from '../slices/loaderSlice'
import { setEditPost } from '../slices/postsSlice'
import PostDetailsSkeleton from '../components/Skeletons/PostDetailsSkeleton'
import ImageWithSkeleton from '../components/Skeletons/ImageWithSkeleton'
import * as api from '../api'
import { updatePost } from '../services/posts'
import { logUserOut } from '../slices/authSlice'
import { checkUserToken } from '../services/checkUserToken'
import { stripHtml } from '../utils/uploadImage'
import PostDetailsComment from '../components/Posts/Post/PostDetailsComment'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import type { PostComment, PostItem } from '../types'

TimeAgo.addLocale(en)
const timeAgo = new TimeAgo('en-US')

function estimateReadTime(text = ''): string {
  const clean = stripHtml(text)
  const words = clean.split(/\s+/).filter(Boolean).length
  return `${Math.max(1, Math.ceil(words / 180))} min read`
}

function PostDetails() {
  const location = useLocation()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const postId = location.pathname.split('/')[2] || ''
  const { loading } = useAppSelector((state) => state.loading)
  const { user } = useAppSelector((state) => state.auth)
  const [postData, setPostData] = useState<PostItem | null>(null)
  const [fetchError, setFetchError] = useState(false)

  useEffect(() => {
    let active = true
    const fetchPost = async () => {
      setPostData(null)
      setFetchError(false)
      dispatch(setLoading(true))
      try {
        const { data } = await api.getPost(postId)
        if (!active) return
        setPostData(data)
      } catch {
        if (!active) return
        setFetchError(true)
      } finally {
        if (active) dispatch(setLoading(false))
      }
    }
    fetchPost()
    return () => {
      active = false
    }
  }, [postId, dispatch])

  const handleOnLike = (likes: string[] = []) => {
    if (!postData) return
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
        ? { ...postData, likes: [...likes, user.result._id] }
        : {
            ...postData,
            likes: likes.filter((like) => like !== user.result._id),
          }

    setPostData(updatedPost)
    dispatch(updatePost(updatedPost, postData._id))
  }

  const handleCommentDel = (delComment: PostComment) => {
    if (!postData) return
    if (!user) {
      toast.error('You are not Logged In!')
      return
    }

    if (!checkUserToken()) {
      toast.info('Session Expired!')
      dispatch(logUserOut())
      return
    }

    if (
      postData.comments
        .map((comment) => comment._id)
        .includes(delComment._id)
    ) {
      const updatedPost: PostItem = {
        ...postData,
        comments: postData.comments.filter(
          (comment) => comment._id !== delComment._id
        ),
      }
      setPostData(updatedPost)
      dispatch(updatePost(updatedPost, postData._id))
    }
  }

  const handleEdit = () => {
    if (!postData) return
    dispatch(setEditPost(postData))
    navigate(`/edit/${postData._id}`)
  }

  if (loading) {
    return <PostDetailsSkeleton />
  }

  if (fetchError || postData === null) {
    return (
      <div className='max-w-4xl mx-auto neo-surface rounded-3xl p-10 sm:p-14 text-center shadow-card space-y-4'>
        <h2 className='text-xl sm:text-2xl font-bold text-slate-900 dark:text-white'>
          Story not found
        </h2>
        <p className='text-sm text-slate-500 dark:text-zinc-400'>
          This story may have been removed or could not be loaded.
        </p>
        <button
          type='button'
          onClick={() => navigate('/posts')}
          className='inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-sm transition-all'
        >
          <FiArrowLeft className='w-4 h-4' />
          <span>Back to Stories</span>
        </button>
      </div>
    )
  }

  const {
    title,
    message = '',
    name,
    creator,
    tags = [],
    selectedFile,
    createdAt,
    likes = [],
  } = postData

  const isAuthor = Boolean(user && user.result?._id === creator)
  const isLiked = Boolean(
    user && likes.length > 0 && likes.includes(user.result?._id)
  )
  const isRichHtml = /<[a-z][\s\S]*>/i.test(message)
  const sanitizedHtml = isRichHtml ? DOMPurify.sanitize(message) : ''

  return (
    <div className='max-w-4xl mx-auto space-y-6'>
      {/* Back Breadcrumb & Author Edit */}
      <div className='flex items-center justify-between gap-3'>
        <button
          type='button'
          onClick={() => navigate('/posts')}
          className='inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-zinc-300 neo-surface hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors'
        >
          <FiArrowLeft className='w-4 h-4' />
          <span>Back to Stories</span>
        </button>

        {isAuthor && (
          <button
            type='button'
            onClick={handleEdit}
            className='inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-indigo-600 dark:text-indigo-300 neo-surface hover:bg-indigo-50 dark:hover:bg-indigo-500/20 transition-colors'
          >
            <FiEdit3 className='w-4 h-4' />
            <span>Edit Story</span>
          </button>
        )}
      </div>

      {/* Article Container */}
      <article className='neo-surface rounded-3xl overflow-hidden shadow-card'>
        {selectedFile && selectedFile !== '' && (
          <div className='w-full h-64 sm:h-96 overflow-hidden bg-slate-100 dark:bg-zinc-900 postDetailsImg'>
            <ImageWithSkeleton
              alt={title || 'Post cover'}
              loading='lazy'
              src={selectedFile}
              className='w-full h-full object-cover object-center'
            />
          </div>
        )}

        <div className='p-6 sm:p-10 space-y-6'>
          {/* Tags */}
          {tags.length > 0 && (
            <div className='flex items-center flex-wrap gap-2'>
              {tags.map((tg, index) => (
                <span
                  key={index}
                  className='inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-500/30'
                >
                  #{tg}
                </span>
              ))}
            </div>
          )}

          {/* Headline */}
          <h1 className='text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight'>
            {title}
          </h1>

          {/* Author & Metadata Bar */}
          <div className='flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-200/80 dark:border-zinc-800'>
            <div className='flex items-center gap-3'>
              <div className='w-11 h-11 rounded-full bg-gradient-to-br from-indigo-600 to-cyan-500 text-white font-bold text-base flex items-center justify-center shadow-sm'>
                {name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div>
                <p className='text-sm font-bold text-slate-900 dark:text-white'>
                  {name}
                </p>
                <div className='flex flex-wrap items-center gap-2.5 text-xs text-slate-500 dark:text-zinc-400'>
                  <span className='inline-flex items-center gap-1'>
                    <FiCalendar className='w-3.5 h-3.5' />
                    <span>
                      {createdAt
                        ? timeAgo.format(new Date(createdAt))
                        : 'Recently'}
                    </span>
                  </span>
                  <span>•</span>
                  <span className='inline-flex items-center gap-1'>
                    <FiClock className='w-3.5 h-3.5' />
                    <span>{estimateReadTime(message)}</span>
                  </span>
                </div>
              </div>
            </div>

            <button
              type='button'
              onClick={() => handleOnLike(likes)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
                isLiked
                  ? 'bg-rose-50 dark:bg-rose-500/20 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-500/30 shadow-sm'
                  : 'bg-slate-50 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-rose-300 hover:text-rose-600 dark:hover:text-rose-400'
              }`}
            >
              {isLiked ? (
                <FaHeart className='w-4 h-4 text-rose-500' />
              ) : (
                <FiHeart className='w-4 h-4' />
              )}
              <span>
                {likes.length} {likes.length === 1 ? 'Like' : 'Likes'}
              </span>
            </button>
          </div>

          {/* Story Body (Rich HTML or Plain Text) */}
          {isRichHtml ? (
            <div
              className='neo-prose text-base sm:text-lg text-slate-700 dark:text-zinc-300'
              dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
            />
          ) : (
            <div className='text-base sm:text-lg leading-relaxed text-slate-700 dark:text-zinc-300 whitespace-pre-line break-words'>
              {message}
            </div>
          )}
        </div>
      </article>

      {/* Discussion / Comments */}
      <PostDetailsComment
        user={user}
        id={postId}
        post={postData}
        onPostUpdate={setPostData}
        handleCommentDel={handleCommentDel}
      />
    </div>
  )
}

export default PostDetails
