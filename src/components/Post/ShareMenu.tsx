import { useEffect, useRef, useState } from 'react'
import { FiShare2, FiLink, FiTwitter, FiLinkedin, FiFacebook, FiCheck } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import { toast } from 'react-toastify'

import { API_BASE_URL } from '../../api'

interface ShareMenuProps {
  postId: string
  title: string
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Fallback for browsers / contexts without the async clipboard API
    const el = document.createElement('textarea')
    el.value = text
    el.setAttribute('readonly', '')
    el.style.position = 'fixed'
    el.style.opacity = '0'
    document.body.appendChild(el)
    el.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(el)
    return ok
  }
}

function ShareMenu({ postId, title }: ShareMenuProps) {
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const rootRef = useRef<HTMLDivElement | null>(null)

  const pageUrl = `${window.location.origin}/post/${postId}`
  // The API serves Open Graph tags then redirects, so link previews work on social sites.
  const previewUrl = `${API_BASE_URL}/share/${postId}`
  const text = encodeURIComponent(title)
  const link = encodeURIComponent(previewUrl)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const handleCopy = async () => {
    const ok = await copyText(pageUrl)
    if (ok) {
      setCopied(true)
      toast.success('Link copied to clipboard')
      window.setTimeout(() => setCopied(false), 2000)
    } else {
      toast.error('Could not copy the link')
    }
  }

  const handleShareClick = async () => {
    // Phones and some desktops have a native share sheet, which is nicer than ours.
    if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
      try {
        await navigator.share({ title, url: pageUrl })
        return
      } catch (error) {
        if ((error as DOMException)?.name === 'AbortError') return
      }
    }
    setOpen((prev) => !prev)
  }

  const itemClass =
    'flex items-center gap-2.5 w-full px-3 py-2 rounded-lg text-sm font-medium text-slate-700 dark:text-zinc-200 hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors text-left'

  return (
    <div ref={rootRef} className='relative'>
      <button
        type='button'
        onClick={handleShareClick}
        aria-haspopup='menu'
        aria-expanded={open}
        className='btn-anim inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold border bg-slate-50 dark:bg-zinc-900 text-slate-700 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-indigo-300 hover:text-indigo-600 dark:hover:text-indigo-400'
      >
        <FiShare2 className='w-4 h-4' />
        <span>Share</span>
      </button>

      {open && (
        <div
          role='menu'
          aria-label='Share this story'
          className='animate-scale-in origin-top-right absolute right-0 mt-2 w-56 p-1.5 rounded-2xl neo-surface shadow-card-hover z-30'
        >
          <button type='button' role='menuitem' onClick={handleCopy} className={itemClass}>
            {copied ? (
              <FiCheck className='w-4 h-4 text-emerald-500' />
            ) : (
              <FiLink className='w-4 h-4 text-indigo-500' />
            )}
            <span>{copied ? 'Copied!' : 'Copy link'}</span>
          </button>
          <a
            role='menuitem'
            className={itemClass}
            target='_blank'
            rel='noopener noreferrer'
            href={`https://twitter.com/intent/tweet?text=${text}&url=${link}`}
          >
            <FiTwitter className='w-4 h-4 text-sky-500' />
            <span>Share on X</span>
          </a>
          <a
            role='menuitem'
            className={itemClass}
            target='_blank'
            rel='noopener noreferrer'
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${link}`}
          >
            <FiLinkedin className='w-4 h-4 text-blue-600' />
            <span>Share on LinkedIn</span>
          </a>
          <a
            role='menuitem'
            className={itemClass}
            target='_blank'
            rel='noopener noreferrer'
            href={`https://wa.me/?text=${text}%20${link}`}
          >
            <FaWhatsapp className='w-4 h-4 text-emerald-500' />
            <span>Share on WhatsApp</span>
          </a>
          <a
            role='menuitem'
            className={itemClass}
            target='_blank'
            rel='noopener noreferrer'
            href={`https://www.facebook.com/sharer/sharer.php?u=${link}`}
          >
            <FiFacebook className='w-4 h-4 text-blue-500' />
            <span>Share on Facebook</span>
          </a>
        </div>
      )}
    </div>
  )
}

export default ShareMenu
