import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import DOMPurify from 'dompurify'
import TimeAgo from 'javascript-time-ago'
import en from 'javascript-time-ago/locale/en'
import {
  FiArrowLeft,
  FiHeart,
  FiClock,
  FiCalendar,
  FiEdit3,
  FiEye,
  FiLock,
} from 'react-icons/fi'
import { FaHeart } from 'react-icons/fa'
import { toast } from 'react-toastify'

import { setLoading } from '../slices/loaderSlice'
import { setEditPost } from '../slices/postsSlice'
import PostDetailsSkeleton from '../components/Skeletons/PostDetailsSkeleton'
import ImageWithSkeleton from '../components/Skeletons/ImageWithSkeleton'
import * as api from '../api'
import { toggleLike } from '../services/posts'
import { stripHtml } from '../utils/uploadImage'
import { buildToc } from '../utils/toc'
import { estimateReadTime, formatCount, formatDateTime } from '../utils/format'
import { getApiError } from '../utils/apiError'
import { useAuthGuard } from '../hooks/useAuthGuard'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import PostDetailsComment from '../components/Posts/Post/PostDetailsComment'
import ReadingProgress from '../components/Post/ReadingProgress'
import TableOfContents from '../components/Post/TableOfContents'
import ShareMenu from '../components/Post/ShareMenu'
import BookmarkButton from '../components/Post/BookmarkButton'
import FollowButton from '../components/Post/FollowButton'
import RelatedPosts from '../components/Post/RelatedPosts'
import UserAvatar from '../components/UserAvatar'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import type { PostItem } from '../types'

TimeAgo.addLocale(en)
const timeAgo = new TimeAgo('en-US')

function PostDetails() {
  const { id: postId = '' } = useParams<{ id: string }>()
  const location = useLocation()
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { loading } = useAppSelector((state) => state.loading)
  const { user, guard } = useAuthGuard()
  const [postData, setPostData] = useState<PostItem | null>(null)
  const [fetchError, setFetchError] = useState(false)
  const articleRef = useRef<HTMLElement | null>(null)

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

  // Count one view per browser session. The server ignores the author's own reads.
  const viewedId = postData?._id
  const viewedStatus = postData?.status
  useEffect(() => {
    if (!viewedId || viewedStatus === 'draft' || viewedStatus === 'scheduled') return
    const key = `neo_blogs_viewed_${viewedId}`
    try {
      if (sessionStorage.getItem(key)) return
      sessionStorage.setItem(key, '1')
    } catch {
      // sessionStorage unavailable: fall through and count the view
    }
    api
      .recordView(viewedId)
      .then(({ data }) =>
        setPostData((prev) => (prev && prev._id === viewedId ? { ...prev, views: data.views } : prev))
      )
      .catch(() => undefined)
  }, [viewedId, viewedStatus])

  // Deep link to #comments (from the feed's comment counter) once the page has rendered.
  useEffect(() => {
    if (!postData || location.hash !== '#comments') return
    const timer = window.setTimeout(() => {
      document.getElementById('comments')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 450)
    return () => window.clearTimeout(timer)
  }, [postData, location.hash])

  const message = postData?.message ?? ''
  const isRichHtml = /<[a-z][\s\S]*>/i.test(message)
  const { html: articleHtml, items: tocItems } = useMemo(
    () => (isRichHtml ? buildToc(DOMPurify.sanitize(message)) : { html: '', items: [] }),
    [isRichHtml, message]
  )

  const description = useMemo(() => stripHtml(message).slice(0, 160), [message])
  useDocumentMeta({
    title: postData?.title,
    description: description || undefined,
    image: postData?.selectedFile || undefined,
    type: 'article',
  })

  const handleOnLike = async () => {
    if (!postData || !guard('like stories')) return
    try {
      const updated = await dispatch(toggleLike(postData._id))
      setPostData(updated)
    } catch (error) {
      toast.error(getApiError(error, 'Could not update your like'))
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
          This story may have been removed, unpublished, or could not be loaded.
        </p>
        <button
          type='button'
          onClick={() => navigate('/posts')}
          className='btn-anim inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-sm'
        >
          <FiArrowLeft className='w-4 h-4' />
          <span>Back to Stories</span>
        </button>
      </div>
    )
  }

  const {
    title,
    name,
    creator,
    tags = [],
    selectedFile,
    createdAt,
    likes = [],
    status,
    publishAt,
    views = 0,
    authorAvatar,
  } = postData

  const isAuthor = Boolean(user && user.result?._id === creator)
  const isLiked = Boolean(
    user && likes.length > 0 && likes.includes(user.result?._id)
  )
  const isLive = status !== 'draft' && status !== 'scheduled'

  return (
    <div className='max-w-4xl mx-auto space-y-6'>
      <ReadingProgress targetRef={articleRef} />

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
            className='btn-anim inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-indigo-600 dark:text-indigo-300 neo-surface hover:bg-indigo-50 dark:hover:bg-indigo-500/20'
          >
            <FiEdit3 className='w-4 h-4' />
            <span>Edit Story</span>
          </button>
        )}
      </div>

      {/* Only the author can open drafts and future-dated stories */}
      {!isLive && (
        <div
          role='status'
          className='rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 px-4 py-3 text-sm text-amber-800 dark:text-amber-200 flex items-center gap-2.5'
        >
          <FiLock className='w-4 h-4 shrink-0' />
          <span>
            {status === 'scheduled'
              ? `Scheduled for ${formatDateTime(publishAt)}. Only you can see this until then.`
              : 'This story is a draft. Only you can see it.'}
          </span>
        </div>
      )}

      {/* Article Container */}
      <article ref={articleRef} className='neo-surface rounded-3xl overflow-hidden shadow-card'>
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
                <Link
                  key={index}
                  to={`/tag/${encodeURIComponent(tg)}`}
                  className='inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-100 dark:border-indigo-500/30 hover:bg-indigo-100 dark:hover:bg-indigo-500/30 transition-colors'
                >
                  #{tg}
                </Link>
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
              <Link to={`/profile/${creator}`} aria-label={`View ${name}'s profile`}>
                <UserAvatar name={name} src={authorAvatar} className='w-11 h-11 text-base' />
              </Link>
              <div>
                <div className='flex items-center gap-2.5 flex-wrap'>
                  <Link
                    to={`/profile/${creator}`}
                    className='text-sm font-bold text-slate-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors'
                  >
                    {name}
                  </Link>
                  <FollowButton authorId={creator} authorName={name} size='sm' />
                </div>
                <div className='flex flex-wrap items-center gap-2.5 text-xs text-slate-500 dark:text-zinc-400 mt-0.5'>
                  <span className='inline-flex items-center gap-1'>
                    <FiCalendar className='w-3.5 h-3.5' />
                    <span>
                      {createdAt
                        ? timeAgo.format(new Date(createdAt))
                        : 'Recently'}
                    </span>
                  </span>
                  <span aria-hidden='true'>•</span>
                  <span className='inline-flex items-center gap-1'>
                    <FiClock className='w-3.5 h-3.5' />
                    <span>{estimateReadTime(message)}</span>
                  </span>
                  {isLive && (
                    <>
                      <span aria-hidden='true'>•</span>
                      <span className='inline-flex items-center gap-1' title={`${views} views`}>
                        <FiEye className='w-3.5 h-3.5' />
                        <span>
                          {formatCount(views)} {views === 1 ? 'view' : 'views'}
                        </span>
                      </span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className='flex flex-wrap items-center gap-2'>
              <button
                type='button'
                onClick={handleOnLike}
                aria-pressed={isLiked}
                className={`btn-anim inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border ${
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
              {isLive && <BookmarkButton postId={postData._id} variant='pill' />}
              {isLive && <ShareMenu postId={postData._id} title={title} />}
            </div>
          </div>

          <TableOfContents key={postData._id} items={tocItems} />

          {/* Story Body (Rich HTML or Plain Text) */}
          {isRichHtml ? (
            <div
              className='neo-prose text-base sm:text-lg text-slate-700 dark:text-zinc-300'
              dangerouslySetInnerHTML={{ __html: articleHtml }}
            />
          ) : (
            <div className='text-base sm:text-lg leading-relaxed text-slate-700 dark:text-zinc-300 whitespace-pre-line break-words'>
              {message}
            </div>
          )}
        </div>
      </article>

      {/* Discussion / Comments */}
      <PostDetailsComment post={postData} onPostUpdate={setPostData} />

      {isLive && <RelatedPosts postId={postData._id} />}
    </div>
  )
}

export default PostDetails
