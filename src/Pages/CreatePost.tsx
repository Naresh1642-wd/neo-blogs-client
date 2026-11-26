import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiArrowLeft,
  FiCheck,
  FiClock,
  FiFeather,
  FiImage,
  FiLoader,
  FiUploadCloud,
  FiX,
} from 'react-icons/fi'

import * as api from '../api'
import { isImage } from '../validImage'
import { createPost, updatePost } from '../services/posts'
import { setEditPost } from '../slices/postsSlice'
import { logUserOut } from '../slices/authSlice'
import { checkUserToken } from '../services/checkUserToken'
import { stripHtml, uploadImageToCloudinary } from '../utils/uploadImage'
import TagsInput from '../components/Form/TagsInput'
import RichTextEditor from '../components/Form/RichTextEditor'
import EditorSkeleton from '../components/Skeletons/EditorSkeleton'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import type { NewPostPayload, PostItem } from '../types'

const SUGGESTED_TAGS = [
  'Technology',
  'Design',
  'Engineering',
  'AI',
  'Tutorial',
  'Opinion',
]

function CreatePost() {
  const { id } = useParams<{ id?: string }>()
  const isEditMode = Boolean(id)

  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const thumbnailInputRef = useRef<HTMLInputElement | null>(null)

  const { editPost } = useAppSelector((state) => state.posts)
  const { user } = useAppSelector((state) => state.auth)

  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [tagInputs, setTagInputs] = useState<string[]>([])
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [thumbnailUrl, setThumbnailUrl] = useState('')
  const [thumbnailPreview, setThumbnailPreview] = useState('')
  const [initialLoading, setInitialLoading] = useState(isEditMode)
  const [uploadingImages, setUploadingImages] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Auth guard
  useEffect(() => {
    if (!user || !checkUserToken()) {
      if (user) {
        toast.info('Session Expired!')
        dispatch(logUserOut())
      } else {
        toast.info('Please sign in to write a story')
      }
      navigate('/auth', { replace: true })
    }
  }, [user, dispatch, navigate])

  // Load post when editing (/edit/:id)
  useEffect(() => {
    if (!isEditMode || !user || !id) return

    const hydratePost = (post: PostItem | null) => {
      if (!post) {
        toast.error('Post not found')
        navigate('/posts', { replace: true })
        return
      }
      if (post.creator !== user.result?._id) {
        toast.error('You can only edit your own stories')
        navigate('/posts', { replace: true })
        return
      }
      setTitle(post.title || '')
      setMessage(post.message || '')
      setTagInputs(post.tags || [])
      setThumbnailUrl(post.selectedFile || '')
      setThumbnailPreview(post.selectedFile || '')
      setThumbnailFile(null)
      setInitialLoading(false)
    }

    if (editPost && editPost._id === id) {
      hydratePost(editPost)
      return
    }

    let active = true
    const loadPost = async () => {
      setInitialLoading(true)
      try {
        const { data } = await api.getPost(id)
        if (!active) return
        dispatch(setEditPost(data))
        hydratePost(data)
      } catch {
        if (!active) return
        toast.error('Failed to load post for editing')
        navigate('/posts', { replace: true })
      }
    }

    loadPost()
    return () => {
      active = false
    }
  }, [isEditMode, id, editPost, user, dispatch, navigate])

  // Reset fields if switching from /edit/:id back to /create
  useEffect(() => {
    if (!isEditMode) {
      dispatch(setEditPost(null))
      setTitle('')
      setMessage('')
      setTagInputs([])
      setThumbnailFile(null)
      setThumbnailUrl('')
      setThumbnailPreview('')
      setInitialLoading(false)
    }
  }, [isEditMode, dispatch])

  useEffect(() => {
    return () => {
      if (thumbnailPreview && thumbnailPreview.startsWith('blob:')) {
        URL.revokeObjectURL(thumbnailPreview)
      }
    }
  }, [thumbnailPreview])

  const handleThumbnailChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!isImage(file)) {
      toast.error('Please select a valid image file for the thumbnail')
      return
    }
    setThumbnailFile(file)
    setThumbnailPreview(URL.createObjectURL(file))
  }

  const handleRemoveThumbnail = () => {
    setThumbnailFile(null)
    setThumbnailUrl('')
    setThumbnailPreview('')
    if (thumbnailInputRef.current) thumbnailInputRef.current.value = ''
  }

  const toggleSuggestedTag = (tag: string) => {
    setTagInputs((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    )
  }

  const handleClear = () => {
    setTitle('')
    setMessage('')
    setTagInputs([])
    handleRemoveThumbnail()
  }

  const handleCancel = () => {
    dispatch(setEditPost(null))
    navigate(-1)
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!user || !checkUserToken()) {
      toast.info('Session Expired!')
      dispatch(logUserOut())
      navigate('/auth')
      return
    }

    if (!title.trim()) {
      toast.error('Please enter a blog title')
      return
    }

    const hasText = stripHtml(message).length > 0
    const hasEmbeddedImage = /<img/i.test(message)
    if (!hasText && !hasEmbeddedImage) {
      toast.error('Please add content to your blog story')
      return
    }

    if (uploadingImages) {
      toast.info('Please wait for content images to finish uploading')
      return
    }

    setSubmitting(true)
    try {
      let finalThumbnail = thumbnailUrl
      if (thumbnailFile) {
        finalThumbnail = await uploadImageToCloudinary(thumbnailFile)
      }

      if (isEditMode && id) {
        const updatedPayload: Partial<PostItem> = {
          ...(editPost || {}),
          title: title.trim(),
          message,
          tags: tagInputs,
          selectedFile: finalThumbnail,
        }
        const saved = await dispatch(updatePost(updatedPayload, id))
        dispatch(setEditPost(null))
        toast.success('Story updated successfully!')
        navigate(`/post/${saved?._id || id}`)
      } else {
        const newPost: NewPostPayload = {
          title: title.trim(),
          message,
          tags: tagInputs,
          selectedFile: finalThumbnail,
          name: user.result.name,
          creator: user.result._id,
          createdAt: new Date().toISOString(),
        }
        const created = await dispatch(createPost(newPost))
        toast.success('Story published successfully!')
        navigate(created?._id ? `/post/${created._id}` : '/posts')
      }
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : 'Something went wrong while saving your story'
      toast.error(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const plainText = stripHtml(message)
  const wordCount = plainText ? plainText.split(/\s+/).length : 0
  const readMins = Math.max(1, Math.ceil(wordCount / 180))

  if (initialLoading) {
    return <EditorSkeleton />
  }

  return (
    <div className='max-w-4xl mx-auto space-y-6'>
      {/* Top Bar */}
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <button
          type='button'
          onClick={() => navigate(-1)}
          className='inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-zinc-300 neo-surface hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors'
        >
          <FiArrowLeft className='w-4 h-4' />
          <span>Back</span>
        </button>

        <div className='flex items-center gap-3 text-xs font-medium text-slate-500 dark:text-zinc-400 neo-surface px-3.5 py-2 rounded-xl'>
          <span>{wordCount} words</span>
          <span className='text-slate-300 dark:text-zinc-700'>•</span>
          <span className='inline-flex items-center gap-1'>
            <FiClock className='w-3.5 h-3.5' />
            <span>{readMins} min read</span>
          </span>
        </div>
      </div>

      {/* Main Editor Card */}
      <form
        onSubmit={handleSubmit}
        autoComplete='off'
        className='neo-surface rounded-3xl p-6 sm:p-8 shadow-card space-y-6'
      >
        {/* Header */}
        <div className='flex items-center justify-between border-b border-slate-200/80 dark:border-zinc-800 pb-4'>
          <div className='flex items-center gap-2.5'>
            <div className='w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-sm'>
              <FiFeather className='w-4 h-4' />
            </div>
            <div>
              <h1 className='text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white'>
                {isEditMode ? 'Edit Story' : 'Write a New Story'}
              </h1>
              <p className='text-xs text-slate-500 dark:text-zinc-400'>
                Add a cover thumbnail, tags, rich formatting, and inline images
              </p>
            </div>
          </div>
          {isEditMode && (
            <span className='px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/30'>
              Editing Mode
            </span>
          )}
        </div>

        {/* Cover Thumbnail Upload */}
        <div className='space-y-2'>
          <div className='flex items-center justify-between'>
            <label className='text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300 flex items-center gap-1.5'>
              <FiImage className='w-3.5 h-3.5 text-indigo-500' />
              <span>Blog Thumbnail</span>
            </label>
            {thumbnailPreview && (
              <button
                type='button'
                onClick={() => thumbnailInputRef.current?.click()}
                className='text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline'
              >
                Replace thumbnail
              </button>
            )}
          </div>

          {thumbnailPreview ? (
            <div className='relative rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-700/80 h-52 sm:h-64 bg-slate-100 dark:bg-zinc-900'>
              <img
                src={thumbnailPreview}
                alt='Blog thumbnail preview'
                className='w-full h-full object-cover'
              />
              <button
                type='button'
                onClick={handleRemoveThumbnail}
                title='Remove thumbnail'
                aria-label='Remove thumbnail'
                className='absolute top-3 right-3 w-8 h-8 rounded-full bg-slate-900/75 text-white hover:bg-rose-600 flex items-center justify-center shadow-md transition-colors'
              >
                <FiX className='w-4 h-4' />
              </button>
            </div>
          ) : (
            <label className='flex flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-900/40 hover:border-indigo-400 dark:hover:border-indigo-500/60 hover:bg-indigo-50/40 dark:hover:bg-indigo-500/5 px-6 py-8 cursor-pointer transition-all'>
              <div className='w-11 h-11 rounded-2xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center'>
                <FiUploadCloud className='w-5 h-5' />
              </div>
              <div className='text-center space-y-0.5'>
                <p className='text-sm font-semibold text-slate-700 dark:text-zinc-200'>
                  Upload a cover thumbnail
                </p>
                <p className='text-xs text-slate-400 dark:text-zinc-500'>
                  Recommended 16:9 PNG, JPG, or WEBP
                </p>
              </div>
              <input
                ref={thumbnailInputRef}
                type='file'
                accept='image/*'
                onChange={handleThumbnailChange}
                className='hidden'
              />
            </label>
          )}
          {thumbnailPreview && (
            <input
              ref={thumbnailInputRef}
              type='file'
              accept='image/*'
              onChange={handleThumbnailChange}
              className='hidden'
            />
          )}
        </div>

        {/* Title */}
        <div className='space-y-1.5'>
          <div className='flex items-center justify-between'>
            <label
              htmlFor='blog-title'
              className='text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300'
            >
              Title
            </label>
            <span className='font-mono text-[11px] text-slate-400 dark:text-zinc-500'>
              {title.length}/120
            </span>
          </div>
          <input
            id='blog-title'
            type='text'
            required
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder='Enter an engaging headline for your blog...'
            className='w-full rounded-2xl border border-slate-200 dark:border-zinc-700/80 bg-white/85 dark:bg-zinc-900/70 px-4 py-3 text-base sm:text-lg font-bold text-slate-900 dark:text-white placeholder:font-normal placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all'
          />
        </div>

        {/* Tags */}
        <div className='space-y-2'>
          <label className='block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300'>
            Tags
          </label>
          <TagsInput
            tagInputs={tagInputs}
            setTagInputs={setTagInputs}
            user={user}
          />
          <div className='flex flex-wrap items-center gap-1.5 pt-0.5'>
            <span className='text-[11px] font-medium text-slate-400 dark:text-zinc-500 mr-1'>
              Suggested:
            </span>
            {SUGGESTED_TAGS.map((tag) => {
              const active = tagInputs.includes(tag)
              return (
                <button
                  key={tag}
                  type='button'
                  onClick={() => toggleSuggestedTag(tag)}
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border transition-colors ${
                    active
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-100/80 dark:bg-zinc-800/80 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-indigo-400'
                  }`}
                >
                  #{tag}
                </button>
              )
            })}
          </div>
        </div>

        {/* Rich Text Editor */}
        <div className='space-y-2'>
          <label className='block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300'>
            Story Content
          </label>
          <RichTextEditor
            value={message}
            onChange={setMessage}
            onUploadingChange={setUploadingImages}
          />
        </div>

        {/* Footer Actions */}
        <div className='pt-4 border-t border-slate-200/80 dark:border-zinc-800 flex flex-wrap items-center justify-end gap-3'>
          {isEditMode ? (
            <button
              type='button'
              onClick={handleCancel}
              disabled={submitting}
              className='px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors'
            >
              Cancel
            </button>
          ) : (
            <button
              type='button'
              onClick={handleClear}
              disabled={submitting}
              className='px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors'
            >
              Clear
            </button>
          )}

          <button
            type='submit'
            disabled={submitting || uploadingImages}
            className='inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/25 hover:shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed'
          >
            {submitting ? (
              <>
                <FiLoader className='w-4 h-4 animate-spin' />
                <span>{isEditMode ? 'Saving...' : 'Publishing...'}</span>
              </>
            ) : (
              <>
                <FiCheck className='w-4 h-4' />
                <span>{isEditMode ? 'Save Changes' : 'Publish Story'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreatePost
