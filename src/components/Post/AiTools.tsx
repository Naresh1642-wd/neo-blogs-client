import { useEffect, useState, type FormEvent } from 'react'
import { FiLoader, FiMessageCircle, FiZap } from 'react-icons/fi'
import { toast } from 'react-toastify'

import * as api from '../../api'
import { MAX_QUESTION_CHARS } from '../../constants/limits'
import { AI_UI_MESSAGES } from '../../constants/messages'
import { useAiEnabled } from '../../hooks/useAiEnabled'
import { getApiError } from '../../utils/apiError'
import type { AiSummary } from '../../types'

function AiTools({ postId }: { postId: string }) {
  const enabled = useAiEnabled()
  const [summary, setSummary] = useState<AiSummary | null>(null)
  const [summarizing, setSummarizing] = useState(false)
  const [question, setQuestion] = useState('')
  const [asking, setAsking] = useState(false)
  const [qa, setQa] = useState<{ question: string; answer: string } | null>(null)

  useEffect(() => {
    setSummary(null)
    setQa(null)
    setQuestion('')
  }, [postId])

  if (!enabled) return null

  const handleSummarize = async () => {
    setSummarizing(true)
    try {
      const { data } = await api.aiSummarize(postId)
      setSummary(data)
    } catch (error) {
      toast.error(getApiError(error, AI_UI_MESSAGES.SUMMARY_FAILED))
    } finally {
      setSummarizing(false)
    }
  }

  const handleAsk = async (e: FormEvent) => {
    e.preventDefault()
    const q = question.trim()
    if (!q || asking) return
    setAsking(true)
    try {
      const { data } = await api.aiAsk(postId, q)
      setQa({ question: q, answer: data.answer })
      setQuestion('')
    } catch (error) {
      toast.error(getApiError(error, AI_UI_MESSAGES.ANSWER_FAILED))
    } finally {
      setAsking(false)
    }
  }

  return (
    <section
      aria-label='AI reading tools'
      className='rounded-2xl border border-indigo-200/70 dark:border-indigo-500/25 bg-indigo-50/50 dark:bg-indigo-500/5 p-4 sm:p-5 space-y-4'
    >
      <div className='flex flex-wrap items-center justify-between gap-2'>
        <h2 className='flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white'>
          <FiZap className='w-4 h-4 text-indigo-500' />
          AI reading tools
        </h2>
        {!summary && (
          <button
            type='button'
            onClick={handleSummarize}
            disabled={summarizing}
            className='inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 transition-colors'
          >
            {summarizing && <FiLoader className='w-3.5 h-3.5 animate-spin' />}
            {summarizing ? 'Summarizing...' : 'Summarize this story'}
          </button>
        )}
      </div>

      {summarizing && (
        <p className='text-xs text-slate-500 dark:text-zinc-400' role='status'>
          This can take up to 30 seconds.
        </p>
      )}

      {summary && (
        <div className='space-y-2 animate-fade-in'>
          <p className='text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400'>
            TL;DR
          </p>
          <p className='text-sm sm:text-base text-slate-700 dark:text-zinc-200'>{summary.summary}</p>
          {summary.keyPoints.length > 0 && (
            <ul className='list-disc pl-5 space-y-1 text-sm text-slate-600 dark:text-zinc-300'>
              {summary.keyPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          )}
          <p className='text-[11px] text-slate-400 dark:text-zinc-500'>
            Written by AI. It may miss nuance, so read the full story for the details.
          </p>
        </div>
      )}

      <form onSubmit={handleAsk} className='space-y-2'>
        <label htmlFor='ai-question' className='text-xs font-semibold text-slate-600 dark:text-zinc-300'>
          Ask a question about this story
        </label>
        <div className='flex flex-col sm:flex-row gap-2'>
          <input
            id='ai-question'
            type='text'
            maxLength={MAX_QUESTION_CHARS}
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder='e.g. What was the biggest downside?'
            className='flex-1 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3 py-2 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500'
          />
          <button
            type='submit'
            disabled={asking || !question.trim()}
            className='inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-indigo-600 hover:bg-indigo-500 disabled:opacity-60 disabled:cursor-not-allowed transition-colors'
          >
            {asking ? (
              <FiLoader className='w-3.5 h-3.5 animate-spin' />
            ) : (
              <FiMessageCircle className='w-3.5 h-3.5' />
            )}
            {asking ? 'Thinking...' : 'Ask'}
          </button>
        </div>
      </form>

      {qa && (
        <div className='rounded-xl bg-white/80 dark:bg-zinc-900/70 border border-slate-200 dark:border-zinc-700 p-3 space-y-1 animate-fade-in'>
          <p className='text-xs font-semibold text-slate-500 dark:text-zinc-400'>{qa.question}</p>
          <p className='text-sm text-slate-700 dark:text-zinc-200 whitespace-pre-line'>{qa.answer}</p>
        </div>
      )}
    </section>
  )
}

export default AiTools
