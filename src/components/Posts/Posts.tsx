import { useMemo } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { FiSearch, FiX, FiBookOpen, FiUsers } from 'react-icons/fi'

import { APP_NAME } from '../../constants/app'
import { FEED_SKELETON_COUNT } from '../../constants/limits'
import { ROUTES } from '../../constants/routes'
import { useAppSelector } from '../../store/hooks'
import { buildFeedUrl, isSearching, parseFeedParams } from '../../utils/feedParams'
import Post from './Post/Post'
import PostCardSkeleton from '../Skeletons/PostCardSkeleton'

function Posts() {
  const { posts, pageInfo } = useAppSelector((state) => state.posts)
  const { loading } = useAppSelector((state) => state.loading)
  const location = useLocation()

  const params = useMemo(() => parseFeedParams(location.search), [location.search])
  const isSearchMode = isSearching(params)
  const isFiltered =
    isSearchMode || params.range !== 'any' || Boolean(params.author)
  const isFollowing = params.feed === 'following'
  const clearSearchUrl = buildFeedUrl({
    sort: params.sort,
    range: params.range,
    feed: params.feed,
  })

  if (loading) {
    return (
      <div
        role='status'
        aria-busy='true'
        aria-label='Loading stories'
        className='grid grid-cols-1 sm:grid-cols-2 gap-6'
      >
        <span className='sr-only'>Loading stories...</span>
        {[...Array(FEED_SKELETON_COUNT)].map((_, idx) => (
          <PostCardSkeleton key={idx} />
        ))}
      </div>
    )
  }

  if (posts.length === 0) {
    const Icon = isFollowing ? FiUsers : isFiltered ? FiSearch : FiBookOpen
    const heading = isFollowing
      ? isFiltered
        ? 'No matching stories from authors you follow'
        : 'Nothing from your follows yet'
      : isFiltered
      ? 'No matching stories found'
      : 'No posts published yet'
    const body = isFollowing
      ? isFiltered
        ? 'Try adjusting your search or date filter, or switch back to all stories.'
        : 'Follow authors from their story or profile page and their new posts will show up here.'
      : isFiltered
      ? 'Try adjusting your keywords, date range or the active tag filters.'
      : `Be the first to share a story on ${APP_NAME} using the composer.`

    return (
      <div className='animate-scale-in neo-surface rounded-3xl p-10 sm:p-14 text-center shadow-card flex flex-col items-center justify-center gap-4'>
        <div className='animate-float w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center'>
          <Icon className='w-7 h-7' />
        </div>
        <div className='space-y-1.5 max-w-md'>
          <h2 className='text-xl sm:text-2xl font-bold text-slate-900 dark:text-white'>
            {heading}
          </h2>
          <p className='text-sm text-slate-500 dark:text-zinc-400'>{body}</p>
        </div>
        {(isFiltered || isFollowing) && (
          <Link
            to={isFiltered ? buildFeedUrl({ feed: params.feed }) : ROUTES.POSTS}
            className='btn-anim btn-sheen mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 shadow-sm hover:shadow-md'
          >
            <FiX className='w-4 h-4' />
            <span>{isFiltered ? 'Clear filters' : 'Back to All Stories'}</span>
          </Link>
        )}
      </div>
    )
  }

  const total = pageInfo?.totalPosts ?? posts.length

  return (
    <div className='space-y-5'>
      {isSearchMode && (
        <div className='animate-fade-in neo-surface rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-3'>
          <div className='flex flex-wrap items-center gap-2 text-sm' role='status'>
            <span className='font-bold text-slate-900 dark:text-white'>
              {total} {total === 1 ? 'result' : 'results'}
            </span>
            {params.title && (
              <span className='px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-500/30'>
                Search: {params.title}
              </span>
            )}
            {params.tags.length > 0 && (
              <span className='px-2.5 py-0.5 rounded-full text-xs font-medium bg-violet-50 dark:bg-violet-500/20 text-violet-700 dark:text-violet-300 border border-violet-200/70 dark:border-violet-500/30'>
                Tags: {params.tags.join(', ')}
              </span>
            )}
          </div>
          <Link
            to={clearSearchUrl}
            className='inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline'
          >
            <FiX className='w-3.5 h-3.5' />
            <span>Clear filters</span>
          </Link>
        </div>
      )}

      <div className='grid grid-cols-1 sm:grid-cols-2 gap-6'>
        {posts.map((post, index) => (
          <Post key={post._id} post={post} index={index} />
        ))}
      </div>
    </div>
  )
}

export default Posts
