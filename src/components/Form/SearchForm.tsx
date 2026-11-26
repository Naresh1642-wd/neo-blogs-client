import { useState, useRef, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiSearch } from 'react-icons/fi'

import TagsInput from './TagsInput'
import { getPostsBySearch } from '../../services/posts'
import { useAppDispatch, useAppSelector } from '../../store/hooks'

function SearchForm() {
  const [tagInputs, setTagInputs] = useState<string[]>([])
  const { user } = useAppSelector((state) => state.auth)
  const inpRef = useRef<HTMLInputElement | null>(null)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const titleValue = inpRef.current?.value?.trim() || ''
    if (!titleValue && tagInputs.length === 0) return

    const searchQuery = {
      title: titleValue,
      tags: tagInputs.join(','),
    }
    dispatch(getPostsBySearch(searchQuery, 1))
    navigate(
      `/posts?page=1&title=${searchQuery.title || 'none'}&tags=${
        searchQuery.tags || 'none'
      }`
    )
    if (inpRef.current) inpRef.current.value = ''
    setTagInputs([])
  }

  return (
    <form
      onSubmit={handleSearch}
      className='neo-surface rounded-2xl p-5 shadow-card space-y-3.5'
    >
      <div className='flex items-center justify-between'>
        <h2 className='text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-200 flex items-center gap-2'>
          <FiSearch className='w-4 h-4 text-indigo-500' />
          <span>Explore Stories</span>
        </h2>
      </div>

      <div className='relative'>
        <FiSearch className='w-4 h-4 text-slate-400 dark:text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none' />
        <input
          type='search'
          placeholder='Search by title...'
          ref={inpRef}
          className='w-full rounded-xl border border-slate-200 dark:border-zinc-700/80 bg-white/80 dark:bg-zinc-900/70 pl-10 pr-3.5 py-2.5 text-sm text-slate-800 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/40 focus:border-indigo-500 transition-all'
        />
      </div>

      <TagsInput
        tagInputs={tagInputs}
        setTagInputs={setTagInputs}
        user={user}
        noAuth={true}
      />

      <button
        type='submit'
        className='w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-sm shadow-indigo-500/20 hover:shadow-md transition-all flex items-center justify-center gap-2'
      >
        <FiSearch className='w-4 h-4' />
        <span>Search Neo Blogs</span>
      </button>
    </form>
  )
}

export default SearchForm
