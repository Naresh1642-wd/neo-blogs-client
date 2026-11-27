import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type KeyboardEvent,
} from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { FiSearch, FiFileText, FiHash } from 'react-icons/fi'

import * as api from '../../api'
import TagsInput from './TagsInput'
import { useAppSelector } from '../../store/hooks'
import type { Suggestions } from '../../types'
import { isCanceled } from '../../utils/apiError'
import { buildFeedUrl, parseFeedParams } from '../../utils/feedParams'

type Option =
  | { kind: 'title'; id: string; label: string }
  | { kind: 'tag'; id: string; label: string }

function SearchForm() {
  const [tagInputs, setTagInputs] = useState<string[]>([])
  const [query, setQuery] = useState('')
  const [suggestions, setSuggestions] = useState<Suggestions>({ titles: [], tags: [] })
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(-1)
  const { user } = useAppSelector((state) => state.auth)
  const inpRef = useRef<HTMLInputElement | null>(null)
  const wrapRef = useRef<HTMLDivElement | null>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const listId = useId()

  const options: Option[] = useMemo(
    () => [
      ...suggestions.titles.map((t) => ({ kind: 'title' as const, id: t._id, label: t.title })),
      ...suggestions.tags.map((t) => ({ kind: 'tag' as const, id: t, label: t })),
    ],
    [suggestions]
  )

  // Debounced suggestions; each keystroke cancels the previous request.
  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setSuggestions({ titles: [], tags: [] })
      return
    }
    const controller = new AbortController()
    const timer = window.setTimeout(async () => {
      try {
        const { data } = await api.getSuggestions(q, controller.signal)
        setSuggestions(data)
        setActive(-1)
      } catch (error) {
        if (!isCanceled(error)) setSuggestions({ titles: [], tags: [] })
      }
    }, 250)
    return () => {
      window.clearTimeout(timer)
      controller.abort()
    }
  }, [query])

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const showList = open && options.length > 0

  const choose = (option: Option) => {
    setOpen(false)
    setActive(-1)
    if (option.kind === 'title') {
      navigate(`/post/${option.id}`)
      return
    }
    setTagInputs((prev) =>
      prev.some((t) => t.toLowerCase() === option.label.toLowerCase())
        ? prev
        : [...prev, option.label]
    )
    setQuery('')
    inpRef.current?.focus()
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' && options.length > 0) {
      e.preventDefault()
      setOpen(true)
      setActive((i) => (i + 1) % options.length)
    } else if (e.key === 'ArrowUp' && options.length > 0) {
      e.preventDefault()
      setOpen(true)
      setActive((i) => (i <= 0 ? options.length - 1 : i - 1))
    } else if (e.key === 'Enter' && showList && active >= 0) {
      e.preventDefault()
      choose(options[active])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const titleValue = query.trim()
    if (!titleValue && tagInputs.length === 0) return

    // Keep the user's sort / date range / tab while changing what they search for.
    const current = parseFeedParams(location.search)
    navigate(
      buildFeedUrl({
        sort: current.sort,
        range: current.range,
        feed: current.feed,
        title: titleValue,
        tags: tagInputs,
        page: 1,
      })
    )
    setQuery('')
    setOpen(false)
    setTagInputs([])
  }

  return (
    <form
      onSubmit={handleSearch}
      role='search'
      className='neo-surface rounded-2xl p-5 shadow-card space-y-3.5'
    >
      <div className='flex items-center justify-between'>
        <h2 className='text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-200 flex items-center gap-2'>
          <FiSearch className='w-4 h-4 text-indigo-500' />
          <span>Explore Stories</span>
        </h2>
      </div>

      <div ref={wrapRef} className='relative'>
        <FiSearch className='w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none' />
        <input
          type='search'
          role='combobox'
          aria-label='Search stories by title or content'
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete='list'
          aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
          autoComplete='off'
          placeholder='Search titles and content...'
          ref={inpRef}
          value={query}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setQuery(e.target.value)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          className='w-full rounded-xl border border-slate-200 dark:border-zinc-700/80 bg-white/80 dark:bg-zinc-900/70 pl-10 pr-3.5 py-2.5 text-sm text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white dark:focus:bg-zinc-900 transition-all duration-200'
        />

        {showList && (
          <ul
            id={listId}
            role='listbox'
            aria-label='Search suggestions'
            className='animate-scale-in origin-top absolute left-0 right-0 top-full mt-2 z-20 max-h-72 overflow-auto p-1.5 rounded-2xl neo-surface shadow-card-hover'
          >
            {options.map((option, i) => (
              <li
                key={`${option.kind}-${option.id}`}
                id={`${listId}-${i}`}
                role='option'
                aria-selected={i === active}
                onMouseEnter={() => setActive(i)}
                // mousedown (not click) so the input keeps focus and the list stays mounted
                onMouseDown={(e) => {
                  e.preventDefault()
                  choose(option)
                }}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm cursor-pointer ${
                  i === active
                    ? 'bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-200'
                    : 'text-slate-700 dark:text-zinc-200'
                }`}
              >
                {option.kind === 'title' ? (
                  <FiFileText className='w-4 h-4 shrink-0 text-slate-400' />
                ) : (
                  <FiHash className='w-4 h-4 shrink-0 text-indigo-500' />
                )}
                <span className='truncate'>{option.label}</span>
                <span className='ml-auto text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-zinc-500'>
                  {option.kind === 'title' ? 'Story' : 'Tag'}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <TagsInput
        tagInputs={tagInputs}
        setTagInputs={setTagInputs}
        user={user}
        noAuth={true}
      />

      <button
        type='submit'
        className='group btn-anim btn-sheen w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-sm shadow-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/30 flex items-center justify-center gap-2'
      >
        <FiSearch className='w-4 h-4 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12' />
        <span>Search Blogs</span>
      </button>
    </form>
  )
}

export default SearchForm
