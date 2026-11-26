import { useEffect, useRef, useState } from 'react'
import Quill from 'quill'
import 'quill/dist/quill.snow.css'
import { toast } from 'react-toastify'
import { FiImage, FiLoader } from 'react-icons/fi'

import { isImage } from '../../validImage'
import { uploadImageToCloudinary } from '../../utils/uploadImage'

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  onUploadingChange?: (uploading: boolean) => void
}

interface UploadStatus {
  done: number
  total: number
}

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
      toast.error('Please select valid image files')
      return
    }

    if (files.length < fileList.length) {
      toast.warning('Some non-image files were skipped')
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

    quill.on('text-change', handleTextChange)
    quill.root.addEventListener('drop', handleDrop)
    quill.root.addEventListener('paste', handlePaste)

    return () => {
      quill.off('text-change', handleTextChange)
      quill.root.removeEventListener('drop', handleDrop)
      quill.root.removeEventListener('paste', handlePaste)
      quillRef.current = null
      container.innerHTML = ''
    }
  }, [])

  // Sync external value changes (e.g., loading existing post when editing or clearing form)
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
      {/* Multi-Image Quick Action Bar */}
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

      {/* Quill Container */}
      <div className='neo-quill rounded-2xl overflow-hidden border border-slate-200 dark:border-zinc-700/80 bg-white/90 dark:bg-zinc-900/75 focus-within:ring-2 focus-within:ring-indigo-500/40 focus-within:border-indigo-500 transition-all'>
        <div ref={containerRef} />
      </div>
    </div>
  )
}

export default RichTextEditor
