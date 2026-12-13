import { useState } from 'react'
import { FiCheck, FiCopy, FiLoader, FiList, FiTag, FiType, FiZap } from 'react-icons/fi'
import { toast } from 'react-toastify'

import * as api from '../../api'
import {
  MAX_TAGS,
  MAX_TITLE_LENGTH,
  MAX_TOPIC_CHARS,
  MIN_AI_STORY_CHARS,
} from '../../constants/limits'
import { AI_UI_MESSAGES } from '../../constants/messages'
import { useAiEnabled } from '../../hooks/useAiEnabled'
import { getApiError } from '../../utils/apiError'
import { copyToClipboard, escapeHtml, stripHtml } from '../../utils/text'
import type { AiMetadata, AiOutline } from '../../types'

interface AiAssistantProps {
  title: string
  message: string
  tags: string[]
  onTitle: (title: string) => void
  onTags: (tags: string[]) => void
  onOutline: (html: string, title: string) => void
}

function outlineToHtml(outline: AiOutline): string {
  return outline.sections
    .map((section) => {
      const points = section.points.length
        ? `<ul>${section.points.map((p) => `<li>${escapeHtml(p)}</li>`).join('')}</ul>`
        : ''
      return `<h2>${escapeHtml(section.heading)}</h2>${points}`
    })
    .join('')
}

function AiAssistant({ title, message, tags, onTitle, onTags, onOutline }: AiAssistantProps) {
  const enabled = useAiEnabled()
  const [busy, setBusy] = useState<'suggest' | 'outline' | null>(null)
  const [topic, setTopic] = useState('')
  const [result, setResult] = useState<AiMetadata | null>(null)

  if (!enabled) return null

  const hasStory = stripHtml(message).length >= MIN_AI_STORY_CHARS

  const handleSuggest = async () => {
    setBusy('suggest')
    try {
      const { data } = await api.aiSuggest(title, message)
      setResult(data)
    } catch (error) {
      toast.error(getApiError(error, AI_UI_MESSAGES.SUGGESTIONS_FAILED))
    } finally {
      setBusy(null)
    }
  }

  const handleOutline = async () => {
    if (!topic.trim()) return
    setBusy('outline')
    try {
      const { data } = await api.aiOutline(topic.trim())
      onOutline(outlineToHtml(data), data.title)
      setTopic('')
      toast.success(AI_UI_MESSAGES.OUTLINE_ADDED)
    } catch (error) {
      toast.error(getApiError(error, AI_UI_MESSAGES.OUTLINE_FAILED))
    } finally {
      setBusy(null)
    }
  }

  const addTag = (tag: string) => {
    if (tags.some((t) => t.toLowerCase() === tag.toLowerCase())) return
    if (tags.length >= MAX_TAGS) {
      toast.info(AI_UI_MESSAGES.TAG_LIMIT_REACHED)
      return
    }
    onTags([...tags, tag])
  }

  const addAllTags = () => {
    if (!result) return
    const merged = [...tags]
    for (const tag of result.tags) {
      if (merged.length >= MAX_TAGS) break
      if (!merged.some((t) => t.toLowerCase() === tag.toLowerCase())) merged.push(tag)
    }
    onTags(merged)
  }

  const copyExcerpt = async () => {
    if (!result) return
    const copied = await copyToClipboard(result.excerpt)
    if (copied) {
      toast.success(AI_UI_MESSAGES.EXCERPT_COPIED)
    } else {
      toast.error(AI_UI_MESSAGES.EXCERPT_COPY_FAILED)
    }
  }

  const chip =
    'inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold border transition-colors'
  const primaryBtn =
    'inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed transition-colors'

  return (
    <section
      aria-label='AI writing assistant'
      className='rounded-2xl border border-indigo-200/70 dark:border-indigo-500/25 bg-indigo-50/50 dark:bg-indigo-500/5 p-4 space-y-4'
    >
      <div className='flex items-center gap-2'>
        <FiZap className='w-4 h-4 text-indigo-500' />
        <h2 className='text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-zinc-300'>
          AI assistant
        </h2>
        <span className='text-[11px] text-slate-400 dark:text-zinc-500'>
          Suggestions only. You stay in control.
        </span>
      </div>

      <div className='space-y-1.5'>
        <label htmlFor='ai-topic' className='text-xs font-semibold text-slate-600 dark:text-zinc-300'>
          Stuck? Draft an outline from a topic
        </label>
        <div className='flex flex-col sm:flex-row gap-2'>
          <input
            id='ai-topic'
            type='text'
            maxLength={MAX_TOPIC_CHARS}
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault()
                handleOutline()
              }
            }}
            placeholder='e.g. Why I moved my side project to GraphQL'
            className='flex-1 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500'
          />
          <button
            type='button'
            onClick={handleOutline}
            disabled={busy !== null || !topic.trim()}
            className={primaryBtn}
          >
            {busy === 'outline' ? (
              <FiLoader className='w-3.5 h-3.5 animate-spin' />
            ) : (
              <FiList className='w-3.5 h-3.5' />
            )}
            {busy === 'outline' ? 'Writing outline...' : 'Create outline'}
          </button>
        </div>
      </div>

      <div className='space-y-2.5'>
        <div className='flex flex-wrap items-center gap-3'>
          <button
            type='button'
            onClick={handleSuggest}
            disabled={busy !== null || !hasStory}
            className={primaryBtn}
          >
            {busy === 'suggest' ? (
              <FiLoader className='w-3.5 h-3.5 animate-spin' />
            ) : (
              <FiZap className='w-3.5 h-3.5' />
            )}
            {busy === 'suggest' ? 'Thinking...' : 'Suggest titles, tags & excerpt'}
          </button>
          {!hasStory && (
            <span className='text-[11px] text-slate-400 dark:text-zinc-500'>
              Write a few sentences first.
            </span>
          )}
          {busy && (
            <span className='text-[11px] text-slate-500 dark:text-zinc-400' role='status'>
              This can take up to 30 seconds.
            </span>
          )}
        </div>

        {result && (
          <div className='space-y-3 animate-fade-in'>
            <div className='space-y-1.5'>
              <p className='flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400'>
                <FiType className='w-3 h-3' /> Titles (click to use)
              </p>
              <ul className='space-y-1.5'>
                {result.titles.map((t) => (
                  <li key={t}>
                    <button
                      type='button'
                      onClick={() => onTitle(t.slice(0, MAX_TITLE_LENGTH))}
                      className={`w-full text-left rounded-lg border px-3 py-2 text-sm transition-colors ${
                        title === t
                          ? 'border-indigo-500 bg-white dark:bg-zinc-800 text-indigo-700 dark:text-indigo-300'
                          : 'border-slate-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/70 text-slate-700 dark:text-zinc-200 hover:border-indigo-400'
                      }`}
                    >
                      {t}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className='space-y-1.5'>
              <div className='flex items-center justify-between'>
                <p className='flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400'>
                  <FiTag className='w-3 h-3' /> Tags
                </p>
                <button
                  type='button'
                  onClick={addAllTags}
                  className='text-[11px] font-semibold text-indigo-600 dark:text-indigo-300 hover:underline'
                >
                  Add all
                </button>
              </div>
              <div className='flex flex-wrap gap-1.5'>
                {result.tags.map((tag) => {
                  const added = tags.some((t) => t.toLowerCase() === tag.toLowerCase())
                  return (
                    <button
                      key={tag}
                      type='button'
                      onClick={() => addTag(tag)}
                      disabled={added}
                      aria-pressed={added}
                      className={`${chip} ${
                        added
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 border-slate-200 dark:border-zinc-700 hover:border-indigo-400'
                      }`}
                    >
                      {added && <FiCheck className='w-3 h-3' />}#{tag}
                    </button>
                  )
                })}
              </div>
            </div>

            <div className='space-y-1.5'>
              <div className='flex items-center justify-between'>
                <p className='text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400'>
                  Excerpt
                </p>
                <button
                  type='button'
                  onClick={copyExcerpt}
                  className='inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 dark:text-indigo-300 hover:underline'
                >
                  <FiCopy className='w-3 h-3' /> Copy
                </button>
              </div>
              <p className='rounded-lg border border-slate-200 dark:border-zinc-700 bg-white/80 dark:bg-zinc-900/70 px-3 py-2 text-sm text-slate-700 dark:text-zinc-200'>
                {result.excerpt}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default AiAssistant
