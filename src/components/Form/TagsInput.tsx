import {
  useState,
  type ChangeEvent,
  type Dispatch,
  type KeyboardEvent,
  type SetStateAction,
} from 'react'
import { FiX, FiTag } from 'react-icons/fi'
import type { AuthUser } from '../../types'

interface TagsInputProps {
  tagInputs: string[]
  setTagInputs: Dispatch<SetStateAction<string[]>>
  user: AuthUser | null
  noAuth?: boolean
}

function TagsInput({ tagInputs, setTagInputs, user, noAuth }: TagsInputProps) {
  const [inputValue, setInputValue] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const isDisabled = !noAuth && !user

  const commitTag = (raw: string) => {
    const cleaned = raw.replace(/,/g, '').trim()
    if (!cleaned) return
    if (tagInputs.some((t) => t.toLowerCase() === cleaned.toLowerCase())) return
    setTagInputs((prev) => [...prev, cleaned])
    setAnnouncement(`Added tag ${cleaned}`)
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value
    if (val.endsWith(' ') || val.endsWith(',')) {
      commitTag(val)
      setInputValue('')
      return
    }
    setInputValue(val)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      if (inputValue.trim()) {
        e.preventDefault()
        commitTag(inputValue)
        setInputValue('')
      }
    } else if (e.key === 'Backspace' && !inputValue && tagInputs.length > 0) {
      setAnnouncement(`Removed tag ${tagInputs[tagInputs.length - 1]}`)
      setTagInputs((prev) => prev.slice(0, -1))
    }
  }

  const handleBlur = () => {
    if (inputValue.trim()) {
      commitTag(inputValue)
      setInputValue('')
    }
  }

  const handleRemove = (tag: string) => {
    setAnnouncement(`Removed tag ${tag}`)
    setTagInputs((prev) => prev.filter((val) => val !== tag))
  }

  return (
    <div className='w-full rounded-xl border border-slate-200 dark:border-zinc-700/80 bg-white/80 dark:bg-zinc-900/70 px-3 py-2 focus-within:ring-4 focus-within:ring-indigo-500/20 focus-within:border-indigo-500 transition-all duration-200'>
      <ul className='flex items-center flex-wrap gap-1.5' aria-label='Selected tags'>
        {tagInputs.map((tag, index) => (
          <li
            key={`${tag}-${index}`}
            className='inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30 animate-scale-in'
          >
            <span>#{tag}</span>
            {!isDisabled && (
              <button
                type='button'
                onClick={() => handleRemove(tag)}
                aria-label={`Remove tag ${tag}`}
                className='text-indigo-400 hover:text-rose-500 transition-colors rounded'
              >
                <FiX className='w-3.5 h-3.5' />
              </button>
            )}
          </li>
        ))}
        <li className='flex items-center gap-1.5 flex-1 min-w-[140px]'>
          <FiTag className='w-3.5 h-3.5 text-slate-400 dark:text-zinc-500 shrink-0' aria-hidden='true' />
          <input
            type='text'
            disabled={isDisabled}
            value={inputValue}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onBlur={handleBlur}
            aria-label='Add a tag. Press space, comma or enter to confirm, backspace to remove the last tag.'
            placeholder='Add tags (space or enter)...'
            className='w-full py-0.5 text-sm bg-transparent text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 outline-none disabled:cursor-not-allowed'
          />
        </li>
      </ul>
      <span className='sr-only' role='status' aria-live='polite'>
        {announcement}
      </span>
    </div>
  )
}

export default TagsInput
