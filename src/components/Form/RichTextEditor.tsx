import { useEffect, useRef, useState } from 'react'
import Quill from 'quill'
import 'quill/dist/quill.snow.css'
import { toast } from 'react-toastify'
import { FiImage, FiLoader, FiZap } from 'react-icons/fi'

import { REWRITE_OPTIONS } from '../../constants/domain'
import { MAX_REWRITE_CHARS } from '../../constants/limits'
import { AI_UI_MESSAGES, COMMON_UI_MESSAGES } from '../../constants/messages'
import { isImage } from '../../validImage'
import { uploadImageToCloudinary } from '../../utils/uploadImage'
import * as api from '../../api'
import { useAiEnabled } from '../../hooks/useAiEnabled'
import { getApiError } from '../../utils/apiError'
import type { AiRewriteMode } from '../../types'

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  onUploadingChange?: (uploading: boolean) => void
}

interface UploadStatus {
  done: number
  total: number
}

const DEFAULT_REWRITE_MODE: AiRewriteMode = 'improve'

function RichTextEditor({
  value,
  onChange,
  onUploadingChange,
}: RichTextEditorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const quillRef = useRef<Quill | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const onChangeRef = useRef(onChange)
  const initialValueRef = useRef(value)
  const isInternalChange = useRef(false)
  const [uploadStatus, setUploadStatus] = useState<UploadStatus | null>(null)

  const aiEnabled = useAiEnabled()
  const lastRange = useRef<{ index: number; length: number } | null>(null)
  const [selectionLength, setSelectionLength] = useState(0)
  const [rewriteMode, setRewriteMode] = useState<AiRewriteMode>(DEFAULT_REWRITE_MODE)
  const [rewriting, setRewriting] = useState(false)

  useEffect(() => {
    onChangeRef.current = onChange
  }, [onChange])

  useEffect(() => {
    onUploadingChange?.(Boolean(uploadStatus))
  }, [uploadStatus, onUploadingChange])

  const uploadAndInsertFiles = async (fileList: FileList | null) => {
    const quill = quillRef.current
    if (!quill || !fileList?.length) return

    const files = Array.from(fileList).filter((file) => file && isImage(file))
    if (files.length === 0) {
      toast.error(COMMON_UI_MESSAGES.SELECT_VALID_IMAGES)
      return
    }

    if (files.length < fileList.length) {
      toast.warning(COMMON_UI_MESSAGES.NON_IMAGE_FILES_SKIPPED)
    }

    setUploadStatus({ done: 0, total: files.length })

    let insertIndex =
      quill.getSelection(true)?.index ?? Math.max(0, quill.getLength() - 1)
    let uploadedCount = 0

    for (let i = 0; i < files.length; i++) {
      try {
        const url = await uploadImageToCloudinary(files[i])
        quill.insertEmbed(insertIndex, 'image', url, 'user')
        insertIndex += 1
        quill.insertText(insertIndex, '\n', 'user')
        insertIndex += 1
        uploadedCount += 1
      } catch {
        toast.error(`Failed to upload "${files[i].name}"`)
      } finally {
        setUploadStatus({ done: i + 1, total: files.length })
      }
    }

    quill.setSelection(insertIndex, 0, 'silent')
    setUploadStatus(null)

    if (uploadedCount > 0) {
      toast.success(
        uploadedCount === 1
          ? 'Image added to story'
          : `${uploadedCount} images added to story`
      )
    }
  }

  const handleRewrite = async () => {
    const quill = quillRef.current
    const range = lastRange.current
    if (!quill || !range || range.length === 0) {
      toast.info(AI_UI_MESSAGES.SELECT_TEXT_FIRST)
      return
    }
    const original = quill.getText(range.index, range.length)
    if (!original.trim()) {
      toast.info(AI_UI_MESSAGES.SELECT_TEXT_FIRST)
      return
    }
    if (original.length > MAX_REWRITE_CHARS) {
      toast.error(AI_UI_MESSAGES.REWRITE_MAX_LENGTH)
      return
    }
    const hasEmbed = quill
      .getContents(range.index, range.length)
      .ops.some((op) => typeof op.insert === 'object')
    if (hasEmbed) {
      toast.error(AI_UI_MESSAGES.REWRITE_IMAGE_SELECTED)
      return
    }

    setRewriting(true)
    try {
      const { data } = await api.aiRewrite(original, rewriteMode)
      if (quill.getText(range.index, range.length) !== original) {
        toast.warning(AI_UI_MESSAGES.REWRITE_STALE_SELECTION)
        return
      }
      quill.deleteText(range.index, range.length, 'user')
      quill.insertText(range.index, data.text, 'user')
      quill.setSelection(range.index, data.text.length, 'silent')
      lastRange.current = { index: range.index, length: data.text.length }
      setSelectionLength(data.text.length)
      toast.success(AI_UI_MESSAGES.REWRITE_APPLIED)
    } catch (error) {
      toast.error(getApiError(error, AI_UI_MESSAGES.REWRITE_FAILED))
    } finally {
      setRewriting(false)
    }
  }

  const uploadHandlerRef = useRef(uploadAndInsertFiles)
  uploadHandlerRef.current = uploadAndInsertFiles

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    container.innerHTML = ''
    const editorEl = document.createElement('div')
    container.appendChild(editorEl)

    const quill = new Quill(editorEl, {
      theme: 'snow',
      placeholder:
        'Write your story here... Formatting, code blocks, quotes, and multiple images are supported.',
      modules: {
        toolbar: {
          container: [
            [{ header: [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            ['blockquote', 'code-block'],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['link', 'image'],
            ['clean'],
          ],
          handlers: {
            image: () => {
              fileInputRef.current?.click()
            },
          },
        },
      },
    })

    quillRef.current = quill

    if (initialValueRef.current) {
      isInternalChange.current = true
      if (/<[a-z][\s\S]*>/i.test(initialValueRef.current)) {
        quill.clipboard.dangerouslyPasteHTML(initialValueRef.current)
      } else {
        quill.setText(initialValueRef.current)
      }
      isInternalChange.current = false
    }

    const handleTextChange = () => {
      if (isInternalChange.current) return
      const html = quill.root.innerHTML
      const isEmpty = quill.getText().trim().length === 0 && !/<img/i.test(html)
      onChangeRef.current?.(isEmpty ? '' : html)
    }

    const handleDrop = (e: DragEvent) => {
      if (e.dataTransfer?.files?.length) {
        const hasImages = Array.from(e.dataTransfer.files).some((f) =>
          isImage(f)
        )
        if (hasImages) {
          e.preventDefault()
          e.stopPropagation()
          uploadHandlerRef.current(e.dataTransfer.files)
        }
      }
    }

    const handlePaste = (e: ClipboardEvent) => {
      const files = e.clipboardData?.files
      if (files?.length) {
        const hasImages = Array.from(files).some((f) => isImage(f))
        if (hasImages) {
          e.preventDefault()
          uploadHandlerRef.current(files)
        }
      }
    }

    const handleSelectionChange = (range: { index: number; length: number } | null) => {
      if (!range) return
      lastRange.current = range
      setSelectionLength(range.length)
    }

    quill.on('text-change', handleTextChange)
    quill.on('selection-change', handleSelectionChange)
    quill.root.addEventListener('drop', handleDrop)
    quill.root.addEventListener('paste', handlePaste)

    return () => {
      quill.off('text-change', handleTextChange)
      quill.off('selection-change', handleSelectionChange)
      quill.root.removeEventListener('drop', handleDrop)
      quill.root.removeEventListener('paste', handlePaste)
      quillRef.current = null
      container.innerHTML = ''
    }
  }, [])

  useEffect(() => {
    const quill = quillRef.current
    if (!quill) return

    const currentHtml = quill.root.innerHTML
    const normalizedCurrent =
      quill.getText().trim().length === 0 && !/<img/i.test(currentHtml)
        ? ''
        : currentHtml

    if ((value || '') !== normalizedCurrent) {
      isInternalChange.current = true
      if (!value) {
        quill.setText('')
      } else if (/<[a-z][\s\S]*>/i.test(value)) {
        quill.clipboard.dangerouslyPasteHTML(value)
      } else {
        quill.setText(value)
      }
      isInternalChange.current = false
    }
  }, [value])

  return (
    <div className='space-y-2.5'>
      <div className='flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50/90 dark:bg-zinc-900/70 border border-slate-200/80 dark:border-zinc-800'>
        <p className='text-xs text-slate-500 dark:text-zinc-400'>
          Tip: Select multiple images at once, or drag & drop / paste images
          directly into your story.
        </p>
        <button
          type='button'
          disabled={Boolean(uploadStatus)}
          onClick={() => fileInputRef.current?.click()}
          className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-indigo-600 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-500/20 hover:bg-indigo-100 dark:hover:bg-indigo-500/25 border border-indigo-200/80 dark:border-indigo-500/30 transition-colors disabled:opacity-60'
        >
          {uploadStatus ? (
            <>
              <FiLoader className='w-3.5 h-3.5 animate-spin' />
              <span>
                Uploading {uploadStatus.done}/{uploadStatus.total}...
              </span>
            </>
          ) : (
            <>
              <FiImage className='w-3.5 h-3.5' />
              <span>Insert Multiple Images</span>
            </>
          )}
        </button>
        <input
          ref={fileInputRef}
          type='file'
          accept='image/*'
          multiple
          className='hidden'
          onChange={(e) => {
            if (e.target.files?.length) {
              uploadAndInsertFiles(e.target.files)
              e.target.value = ''
            }
          }}
        />
      </div>

      {aiEnabled && (
        <div className='flex flex-wrap items-center gap-2 px-3 py-2 rounded-xl bg-indigo-50/60 dark:bg-indigo-500/5 border border-indigo-200/70 dark:border-indigo-500/25'>
          <FiZap className='w-3.5 h-3.5 text-indigo-500' aria-hidden='true' />
          <label htmlFor='ai-rewrite-mode' className='sr-only'>
            How should the AI rewrite the selected text?
          </label>
          <select
            id='ai-rewrite-mode'
            value={rewriteMode}
            onChange={(e) => setRewriteMode(e.target.value as AiRewriteMode)}
            disabled={rewriting}
            className='rounded-lg border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-2 py-1 text-xs text-slate-700 dark:text-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40'
          >
            {REWRITE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <button
            type='button'
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleRewrite}
            disabled={rewriting || selectionLength === 0}
            className='inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed transition-colors'
          >
            {rewriting ? (
              <>
                <FiLoader className='w-3.5 h-3.5 animate-spin' />
                <span>Rewriting...</span>
              </>
            ) : (
              <span>Rewrite selection</span>
            )}
          </button>
          <span className='text-[11px] text-slate-500 dark:text-zinc-400' role='status'>
            {rewriting
              ? 'This can take up to 30 seconds.'
              : selectionLength === 0
                ? 'Select text in your story to rewrite it with AI.'
                : `${selectionLength} characters selected`}
          </span>
        </div>
      )}

      <div className='neo-quill rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-700/80 bg-white/90 dark:bg-zinc-900/75 focus-within:ring-2 focus-within:ring-indigo-500/40 focus-within:border-indigo-500 transition-all'>
        <div ref={containerRef} />
      </div>
    </div>
  )
}

export default RichTextEditor
