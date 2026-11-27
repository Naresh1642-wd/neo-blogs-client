import { useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { FiFeather, FiArrowDown, FiLogIn, FiEdit3 } from 'react-icons/fi'

import Posts from '../components/Posts/Posts'
import TagFilterBar from '../components/Posts/TagFilterBar'
import TrendingCard from '../components/Posts/TrendingCard'
import PaginationComp from '../components/Pagination'
import FeedToolbar, { type ViewMode } from '../components/Feed/FeedToolbar'
import InfiniteLoader from '../components/Feed/InfiniteLoader'
import SearchForm from '../components/Form/SearchForm'
import Skeleton from '../components/Skeletons/Skeleton'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useAppSelector } from '../store/hooks'
import { parseFeedParams } from '../utils/feedParams'

const VIEW_MODE_KEY = 'neo_blogs_feed_mode'

function readViewMode(): ViewMode {
  try {
    return localStorage.getItem(VIEW_MODE_KEY) === 'infinite' ? 'infinite' : 'pages'
  } catch {
    return 'pages'
  }
}

function Home() {
  const { pageInfo } = useAppSelector((state) => state.posts)
  const { loading } = useAppSelector((state) => state.loading)
  const { user } = useAppSelector((state) => state.auth)
  const navigate = useNavigate()
  const location = useLocation()
  const [mode, setMode] = useState<ViewMode>(readViewMode)
  const params = useMemo(() => parseFeedParams(location.search), [location.search])

  useDocumentMeta({
    title: 'Stories',
    description:
      'Discover community stories, search by topic and tag, and follow the authors you enjoy on Neo Blogs.',
  })

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_MODE_KEY, mode)
    } catch {
      // storage can be unavailable (private mode); the choice just won't persist
    }
  }, [mode])

  const handleCreateClick = () => {
    navigate(user ? '/create' : '/auth')
  }

  return (
    <div className='space-y-8'>
      {/* Editorial Hero Strip */}
      <section className='animate-fade-up relative overflow-hidden rounded-3xl neo-surface p-6 sm:p-8 shadow-card'>
        <div className='animate-drift absolute -top-24 -right-24 w-64 h-64 rounded-full bg-gradient-to-br from-indigo-500/20 via-violet-500/20 to-cyan-500/20 blur-3xl pointer-events-none' />
        <div className='relative flex flex-col md:flex-row md:items-center md:justify-between gap-6'>
          <div className='max-w-2xl space-y-2.5'>
            <div className='inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30'>
              <span className='w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse' />
              <span>Neo Blogs Editorial</span>
              {loading && !pageInfo ? (
                <>
                  <span className='text-indigo-300 dark:text-indigo-600'>•</span>
                  <Skeleton className='h-3 w-14 rounded-full' />
                </>
              ) : (
                pageInfo &&
                pageInfo.totalPosts > 0 && (
                  <>
                    <span className='text-indigo-300 dark:text-indigo-600'>•</span>
                    <span>
                      {pageInfo.totalPosts}{' '}
                      {pageInfo.totalPosts === 1 ? 'Story' : 'Stories'}
                    </span>
                  </>
                )
              )}
            </div>
            <h1 className='text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white'>
              Ideas worth reading, stories worth sharing.
            </h1>
            <p className='text-sm sm:text-base text-slate-600 dark:text-zinc-400 leading-relaxed'>
              Discover community perspectives, search across topics and tags, or
              open the Neo Blogs studio to craft rich stories with images.
            </p>
          </div>

          <div className='flex items-center gap-3 shrink-0'>
            <button
              type='button'
              onClick={handleCreateClick}
              className='group btn-anim btn-sheen inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-md shadow-indigo-500/25 hover:shadow-lg hover:shadow-indigo-500/30'
            >
              <FiFeather className='w-4 h-4 transition-transform duration-300 group-hover:-rotate-12' />
              <span>{user ? 'Write a Story' : 'Start Writing'}</span>
            </button>
            <a
              href='#stories-feed'
              className='group btn-anim inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 dark:text-zinc-200 bg-slate-100/90 dark:bg-zinc-800/80 hover:bg-slate-200/80 dark:hover:bg-zinc-700/80 border border-slate-200/80 dark:border-zinc-700/70'
            >
              <span>Browse</span>
              <FiArrowDown className='w-4 h-4 transition-transform duration-300 group-hover:translate-y-0.5' />
            </a>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-8 items-start'>
        {/* Feed + Pagination */}
        <div id='stories-feed' className='lg:col-span-8 flex flex-col'>
          <TagFilterBar />
          <FeedToolbar params={params} mode={mode} onModeChange={setMode} />
          <Posts />
          {mode === 'infinite' ? <InfiniteLoader /> : <PaginationComp />}
        </div>

        {/* Sticky Sidebar: Search + Studio CTA */}
        <aside className='stagger lg:col-span-4 space-y-6 lg:sticky lg:top-24'>
          <div style={{ ['--i' as string]: 2 }}>
            <SearchForm />
          </div>

          <div style={{ ['--i' as string]: 3 }}>
            <TrendingCard />
          </div>

          <div
            style={{ ['--i' as string]: 4 }}
            className='neo-surface rounded-2xl p-6 shadow-card space-y-4'
          >
            <div className='w-11 h-11 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-200/70 dark:border-indigo-500/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400'>
              <FiEdit3 className='w-5 h-5' />
            </div>
            <div className='space-y-1.5'>
              <h2 className='text-base font-bold text-slate-900 dark:text-white'>
                {user ? 'Ready to publish a story?' : 'Publish on Neo Blogs'}
              </h2>
              <p className='text-xs text-slate-500 dark:text-zinc-400 leading-relaxed'>
                {user
                  ? 'Launch the full-page rich text editor to add cover thumbnails, tags, formatting, and multiple inline images.'
                  : 'Sign in to write rich-formatted blog posts with cover thumbnails, tags, and multiple inline images.'}
              </p>
            </div>
            <button
              type='button'
              onClick={handleCreateClick}
              className='btn-anim btn-sheen w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-sm shadow-indigo-500/20 hover:shadow-md hover:shadow-indigo-500/30 inline-flex items-center justify-center gap-2'
            >
              {user ? (
                <>
                  <FiFeather className='w-4 h-4' />
                  <span>Open Story Editor</span>
                </>
              ) : (
                <>
                  <FiLogIn className='w-4 h-4' />
                  <span>Sign In to Write</span>
                </>
              )}
            </button>
          </div>
        </aside>
      </div>
    </div>
  )
}

export default Home
