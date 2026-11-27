import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiBookmark } from 'react-icons/fi'

import * as api from '../api'
import PostGrid from '../components/Posts/PostGrid'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import type { PostItem } from '../types'

function Saved() {
  const [posts, setPosts] = useState<PostItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useDocumentMeta({ title: 'Saved stories' })

  useEffect(() => {
    let active = true
    api
      .getBookmarks()
      .then(({ data }) => active && setPosts(data.results))
      .catch(() => active && setError(true))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  return (
    <div className='space-y-8'>
      <header className='animate-fade-up flex items-center gap-4'>
        <div className='w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25'>
          <FiBookmark className='w-6 h-6' />
        </div>
        <div>
          <h1 className='text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white'>
            Saved stories
          </h1>
          <p className='text-sm text-slate-500 dark:text-zinc-400'>
            Your reading list, most recently saved first.
          </p>
        </div>
      </header>

      <PostGrid
        posts={posts}
        loading={loading}
        error={error}
        onUpdate={(post) =>
          setPosts((prev) => prev.map((p) => (p._id === post._id ? { ...p, ...post } : p)))
        }
        onRemove={(id) => setPosts((prev) => prev.filter((p) => p._id !== id))}
        // Un-saving a story takes it off this list straight away.
        onBookmarkToggled={(id, saved) => {
          if (!saved) setPosts((prev) => prev.filter((p) => p._id !== id))
        }}
        empty={
          <div className='neo-surface rounded-3xl p-10 sm:p-14 text-center shadow-card flex flex-col items-center gap-4'>
            <div className='animate-float w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center'>
              <FiBookmark className='w-7 h-7' />
            </div>
            <div className='space-y-1.5 max-w-md'>
              <h2 className='text-xl font-bold text-slate-900 dark:text-white'>
                Nothing saved yet
              </h2>
              <p className='text-sm text-slate-500 dark:text-zinc-400'>
                Tap the bookmark on any story to keep it here for later.
              </p>
            </div>
            <Link
              to='/posts'
              className='btn-anim btn-sheen inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600'
            >
              Browse stories
            </Link>
          </div>
        }
      />
    </div>
  )
}

export default Saved
