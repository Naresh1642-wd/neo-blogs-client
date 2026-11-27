import { useEffect, useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiArrowLeft,
  FiCalendar,
  FiCheck,
  FiClock,
  FiFeather,
  FiImage,
  FiLoader,
  FiRotateCcw,
  FiSave,
  FiSend,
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
import { formatDateTime, toLocalInputValue } from '../utils/format'
import { getApiError } from '../utils/apiError'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import TagsInput from '../components/Form/TagsInput'
import RichTextEditor from '../components/Form/RichTextEditor'
import EditorSkeleton from '../components/Skeletons/EditorSkeleton'
import { useAppDispatch, useAppSelector } from '../store/hooks'
import type { NewPostPayload, PostItem, PostStatus } from '../types'

const SUGGESTED_TAGS = [
  'Technology',
  'Design',
  'Engineering',
  'AI',
  'Tutorial',
  'Opinion',
]

/* ----------------------------- local autosave ----------------------------- */

interface AutosaveData {
  title: string
  message: string
  tags: string[]
  thumbnailUrl: string
  savedAt: number
}

const autosaveKey = (id?: string) => `neo_blogs_autosave_${id ?? 'new'}`

function readAutosave(id?: string): AutosaveData | null {
  try {
    const raw = localStorage.getItem(autosaveKey(id))
    return raw ? (JSON.parse(raw) as AutosaveData) : null
  } catch {
    return null
  }
}

function writeAutosave(id: string | undefined, data: AutosaveData) {
  try {
    localStorage.setItem(autosaveKey(id), JSON.stringify(data))
  } catch {
    // Storage full or unavailable: autosave is best-effort
  }
}

function clearAutosave(id?: string) {
  try {
    localStorage.removeItem(autosaveKey(id))
  } catch {
    // ignore
  }
}

function hasDraftContent(d: Pick<AutosaveData, 'title' | 'message' | 'tags'>): boolean {
  return Boolean(d.title.trim()) || stripHtml(d.message).length > 0 || /<img/i.test(d.message) || d.tags.length > 0
}

/* -------------------------------------------------------------------------- */

function CreatePost() {
  const { id } = useParams<{ id?: string }>()
  const isEditMode = Boolean(id)

  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()
  const thumbnailInputRef = useRef<HTMLInputElement | null>(null)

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
  const [savingDraft, setSavingDraft] = useState(false)

  // Publishing options (not used when editing an already-published story)
  const [postStatus, setPostStatus] = useState<PostStatus | null>(null)
  const [publishMode, setPublishMode] = useState<'now' | 'schedule'>('now')
  const [scheduleAt, setScheduleAt] = useState('')

  // Local autosave recovery
  const [restorable, setRestorable] = useState<AutosaveData | null>(null)
  const [autosaveReady, setAutosaveReady] = useState(false)
  const [lastAutosave, setLastAutosave] = useState<number | null>(null)
  const baseline = useRef<{ title: string; message: string; tags: string[] }>({
    title: '',
    message: '',
    tags: [],
  })

  const isPublishedEdit = isEditMode && postStatus === 'published'
  const busy = submitting || savingDraft

  useDocumentMeta({ title: isEditMode ? 'Edit story' : 'Write a story' })

  // Auth guard
  useEffect(() => {
    if (!user || !checkUserToken()) {
      if (user) {
        toast.info('Session Expired!')
        dispatch(logUserOut())
      } else {
        toast.info('Please sign in to write a story')
      }
      navigate('/auth', {
        replace: true,
        state: { from: location.pathname },
      })
    }
  }, [user, dispatch, navigate, location.pathname])

  // Load post when editing (/edit/:id). Always fetch fresh from the server so
  // drafts and scheduled stories (which are not in the public feed) load too.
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
      setTitle(post.status === 'draft' && post.title === 'Untitled draft' ? '' : post.title || '')
      setMessage(post.message || '')
      setTagInputs(post.tags || [])
      setThumbnailUrl(post.selectedFile || '')
      setThumbnailPreview(post.selectedFile || '')
      setThumbnailFile(null)
      setPostStatus(post.status ?? 'published')
      if (post.status === 'scheduled' && post.publishAt) {
        setPublishMode('schedule')
        setScheduleAt(toLocalInputValue(new Date(post.publishAt)))
      }
      baseline.current = {
        title: post.status === 'draft' && post.title === 'Untitled draft' ? '' : post.title || '',
        message: post.message || '',
        tags: post.tags || [],
      }
      setInitialLoading(false)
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
  }, [isEditMode, id, user, dispatch, navigate])

  // Clear any stale edit state when starting a brand new story
  useEffect(() => {
    if (!isEditMode) {
      dispatch(setEditPost(null))
      setInitialLoading(false)
    }
  }, [isEditMode, dispatch])

  // Once the story has loaded, offer to restore an unsaved local copy.
  const checkedFor = useRef<string | null>(null)
  useEffect(() => {
    if (initialLoading) return
    const marker = id ?? 'new'
    if (checkedFor.current === marker) return
    checkedFor.current = marker

    const saved = readAutosave(id)
    const differs =
      saved &&
      hasDraftContent(saved) &&
      (saved.title !== baseline.current.title ||
        saved.message !== baseline.current.message ||
        saved.tags.join('|') !== baseline.current.tags.join('|'))

    if (saved && differs) {
      setRestorable(saved)
    } else {
      if (saved) clearAutosave(id)
      setAutosaveReady(true)
    }
  }, [initialLoading, id])

  // Debounced local autosave so a closed tab or crash never loses the text.
  useEffect(() => {
    if (!autosaveReady || initialLoading) return
    const timer = window.setTimeout(() => {
      const current = { title, message, tags: tagInputs }
      if (!hasDraftContent(current)) {
        clearAutosave(id)
        return
      }
      const savedAt = Date.now()
      writeAutosave(id, { ...current, thumbnailUrl, savedAt })
      setLastAutosave(savedAt)
    }, 1200)
    return () => window.clearTimeout(timer)
  }, [title, message, tagInputs, thumbnailUrl, id, autosaveReady, initialLoading])

  useEffect(() => {
    return () => {
      if (thumbnailPreview && thumbnailPreview.startsWith('blob:')) {
        URL.revokeObjectURL(thumbnailPreview)
      }
    }
  }, [thumbnailPreview])

  const handleRestore = () => {
    if (!restorable) return
    setTitle(restorable.title)
    setMessage(restorable.message)
    setTagInputs(restorable.tags)
    if (restorable.thumbnailUrl) {
      setThumbnailUrl(restorable.thumbnailUrl)
      setThumbnailPreview(restorable.thumbnailUrl)
    }
    setRestorable(null)
    setAutosaveReady(true)
    toast.success('Unsaved changes restored')
  }

  const handleDiscardRestore = () => {
    clearAutosave(id)
    setRestorable(null)
    setAutosaveReady(true)
  }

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
    clearAutosave(id)
  }

  const handleCancel = () => {
    dispatch(setEditPost(null))
    navigate(-1)
  }

  /**
   * Saves the story either as a draft or as a live/scheduled story.
   * Drafts skip the "title and content required" checks so half-written
   * ideas can be saved.
   */
  const persist = async (target: 'draft' | 'publish') => {
    if (!user || !checkUserToken()) {
      toast.info('Session Expired!')
      dispatch(logUserOut())
      navigate('/auth', { state: { from: location.pathname } })
      return
    }

    if (uploadingImages) {
      toast.info('Please wait for content images to finish uploading')
      return
    }

    let status: PostStatus
    let publishAt: string | undefined

    if (target === 'draft') {
      status = 'draft'
    } else {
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

      if (isPublishedEdit) {
        status = 'published'
      } else if (publishMode === 'schedule') {
        const when = scheduleAt ? new Date(scheduleAt) : null
        if (!when || Number.isNaN(when.getTime())) {
          toast.error('Choose a date and time to schedule this story')
          return
        }
        if (when.getTime() <= Date.now()) {
          toast.error('Scheduled time must be in the future')
          return
        }
        status = 'scheduled'
        publishAt = when.toISOString()
      } else {
        status = 'published'
      }
    }

    const setBusy = target === 'draft' ? setSavingDraft : setSubmitting
    setBusy(true)
    try {
      let finalThumbnail = thumbnailUrl
      if (thumbnailFile) {
        finalThumbnail = await uploadImageToCloudinary(thumbnailFile)
      }

      const payload: NewPostPayload = {
        title: title.trim(),
        message,
        tags: tagInputs,
        selectedFile: finalThumbnail,
        status,
        publishAt,
      }

      const saved =
        isEditMode && id
          ? await dispatch(updatePost(payload, id))
          : await dispatch(createPost(payload))

      clearAutosave(id)
      clearAutosave(saved._id)
      dispatch(setEditPost(null))

      if (status === 'draft') {
        toast.success('Draft saved')
        setThumbnailUrl(finalThumbnail || '')
        setThumbnailFile(null)
        setPostStatus('draft')
        setLastAutosave(null)
        if (!isEditMode) {
          // Continue editing the same draft rather than creating copies on every save.
          navigate(`/edit/${saved._id}`, { replace: true })
        }
        return
      }

      if (status === 'scheduled') {
        toast.success(`Story scheduled for ${formatDateTime(publishAt)}`)
        navigate('/dashboard')
        return
      }

      toast.success(isEditMode && isPublishedEdit ? 'Story updated successfully!' : 'Story published successfully!')
      navigate(`/post/${saved._id}`)
    } catch (error) {
      toast.error(getApiError(error, 'Something went wrong while saving your story'))
    } finally {
      setBusy(false)
    }
  }

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    persist('publish')
  }

  const plainText = stripHtml(message)
  const wordCount = plainText ? plainText.split(/\s+/).length : 0
  const readMins = Math.max(1, Math.ceil(wordCount / 180))
  const minSchedule = useMemo(() => toLocalInputValue(new Date()), [])

  if (initialLoading) {
    return <EditorSkeleton />
  }

  const primaryLabel = isPublishedEdit
    ? 'Save Changes'
    : publishMode === 'schedule'
    ? 'Schedule Story'
    : 'Publish Story'
  const primaryBusyLabel = isPublishedEdit ? 'Saving...' : publishMode === 'schedule' ? 'Scheduling...' : 'Publishing...'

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
          {lastAutosave && (
            <>
              <span className='text-slate-300 dark:text-zinc-700 hidden sm:inline'>•</span>
              <span className='hidden sm:inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400' role='status'>
                <FiCheck className='w-3.5 h-3.5' />
                <span>Autosaved on this device</span>
              </span>
            </>
          )}
        </div>
      </div>

      {/* Restore banner */}
      {restorable && (
        <div
          role='alert'
          className='animate-fade-up rounded-2xl border border-indigo-200 dark:border-indigo-500/30 bg-indigo-50 dark:bg-indigo-500/10 px-4 py-3.5 flex flex-wrap items-center justify-between gap-3'
        >
          <div className='flex items-center gap-2.5 text-sm text-indigo-800 dark:text-indigo-200'>
            <FiRotateCcw className='w-4 h-4 shrink-0' />
            <span>
              We found unsaved changes from {formatDateTime(new Date(restorable.savedAt).toISOString())}. Restore them?
            </span>
          </div>
          <div className='flex gap-2'>
            <button
              type='button'
              onClick={handleRestore}
              className='btn-anim px-4 py-1.5 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500'
            >
              Restore
            </button>
            <button
              type='button'
              onClick={handleDiscardRestore}
              className='px-4 py-1.5 rounded-lg text-sm font-semibold text-indigo-700 dark:text-indigo-200 hover:bg-indigo-100 dark:hover:bg-indigo-500/20 transition-colors'
            >
              Discard
            </button>
          </div>
        </div>
      )}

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
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                postStatus === 'draft'
                  ? 'bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700'
                  : postStatus === 'scheduled'
                  ? 'bg-sky-50 dark:bg-sky-500/20 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-500/30'
                  : 'bg-amber-50 dark:bg-amber-500/20 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-500/30'
              }`}
            >
              {postStatus === 'draft'
                ? 'Draft'
                : postStatus === 'scheduled'
                ? 'Scheduled'
                : 'Editing Mode'}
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
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder='Enter an engaging headline for your blog...'
            className='w-full rounded-2xl border border-slate-200 dark:border-zinc-700/80 bg-white/85 dark:bg-zinc-900/70 px-4 py-3 text-base sm:text-lg font-bold text-slate-900 dark:text-white placeholder:font-normal placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all duration-200'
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
                  aria-pressed={active}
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

        {/* Publishing options: publish now or schedule */}
        {!isPublishedEdit && (
          <fieldset className='rounded-2xl border border-slate-200/80 dark:border-zinc-800 bg-slate-50/60 dark:bg-zinc-900/40 p-4 space-y-3'>
            <legend className='px-2 text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300 flex items-center gap-1.5'>
              <FiCalendar className='w-3.5 h-3.5 text-indigo-500' />
              Publishing
            </legend>
            <div className='flex flex-wrap gap-2'>
              {(
                [
                  ['now', 'Publish immediately'],
                  ['schedule', 'Schedule for later'],
                ] as const
              ).map(([value, label]) => (
                <label
                  key={value}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-sm font-semibold cursor-pointer transition-all focus-within:ring-4 focus-within:ring-indigo-500/20 ${
                    publishMode === value
                      ? 'bg-white dark:bg-zinc-800 border-indigo-400 dark:border-indigo-500/60 text-indigo-700 dark:text-indigo-300 shadow-sm'
                      : 'border-slate-200 dark:border-zinc-700 text-slate-600 dark:text-zinc-300 hover:border-indigo-300'
                  }`}
                >
                  <input
                    type='radio'
                    name='publish-mode'
                    value={value}
                    checked={publishMode === value}
                    onChange={() => setPublishMode(value)}
                    className='sr-only'
                  />
                  {label}
                </label>
              ))}
            </div>
            {publishMode === 'schedule' && (
              <div className='animate-fade-in space-y-1.5'>
                <label
                  htmlFor='schedule-at'
                  className='block text-xs font-semibold text-slate-600 dark:text-zinc-300'
                >
                  Go live on
                </label>
                <input
                  id='schedule-at'
                  type='datetime-local'
                  value={scheduleAt}
                  min={minSchedule}
                  onChange={(e) => setScheduleAt(e.target.value)}
                  className='rounded-xl border border-slate-200 dark:border-zinc-700/80 bg-white/80 dark:bg-zinc-900/70 px-3.5 py-2 text-sm text-slate-800 dark:text-zinc-100 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all'
                />
                <p className='text-[11px] text-slate-400 dark:text-zinc-500'>
                  The story stays private until then. Times use your local timezone.
                </p>
              </div>
            )}
          </fieldset>
        )}

        {/* Footer Actions */}
        <div className='pt-4 border-t border-slate-200/80 dark:border-zinc-800 flex flex-wrap items-center justify-end gap-3'>
          {isEditMode ? (
            <button
              type='button'
              onClick={handleCancel}
              disabled={busy}
              className='px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors disabled:opacity-60'
            >
              Cancel
            </button>
          ) : (
            <button
              type='button'
              onClick={handleClear}
              disabled={busy}
              className='px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 transition-colors disabled:opacity-60'
            >
              Clear
            </button>
          )}

          {!isPublishedEdit && (
            <button
              type='button'
              onClick={() => persist('draft')}
              disabled={busy || uploadingImages}
              className='btn-anim inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/15 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 border border-indigo-200/70 dark:border-indigo-500/30 disabled:opacity-60 disabled:cursor-not-allowed'
            >
              {savingDraft ? (
                <>
                  <FiLoader className='w-4 h-4 animate-spin' />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <FiSave className='w-4 h-4' />
                  <span>Save Draft</span>
                </>
              )}
            </button>
          )}

          <button
            type='submit'
            disabled={busy || uploadingImages}
            className='btn-anim btn-sheen inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/25 hover:shadow-lg disabled:opacity-60 disabled:cursor-not-allowed'
          >
            {submitting ? (
              <>
                <FiLoader className='w-4 h-4 animate-spin' />
                <span>{primaryBusyLabel}</span>
              </>
            ) : (
              <>
                {publishMode === 'schedule' && !isPublishedEdit ? (
                  <FiCalendar className='w-4 h-4' />
                ) : isPublishedEdit ? (
                  <FiCheck className='w-4 h-4' />
                ) : (
                  <FiSend className='w-4 h-4' />
                )}
                <span>{primaryLabel}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CreatePost
