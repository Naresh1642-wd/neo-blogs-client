import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FiLoader, FiRefreshCw } from 'react-icons/fi'

import { loadFeed, loadMoreFeed } from '../../services/posts'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { feedKey, parseFeedParams } from '../../utils/feedParams'

/**
 * Endless-scroll alternative to <PaginationComp />. Loads page 1 whenever the
 * filters change, then appends further pages as the sentinel scrolls into view.
 */
function InfiniteLoader() {
  const dispatch = useAppDispatch()
  const location = useLocation()
  const { pageInfo, posts } = useAppSelector((state) => state.posts)
  const { loading } = useAppSelector((state) => state.loading)

  const params = useMemo(() => parseFeedParams(location.search), [location.search])
  const key = feedKey(params)

  const nextPage = useRef(2)
  const inFlight = useRef(false)
  const sentinelRef = useRef<HTMLDivElement | null>(null)
  const [loadingMore, setLoadingMore] = useState(false)
  const [failed, setFailed] = useState(false)

  // Fresh filters => start again from page 1.
  useEffect(() => {
    nextPage.current = 2
    inFlight.current = false
    setFailed(false)
    setLoadingMore(false)
    dispatch(loadFeed({ ...params, page: 1 }))
    // `key` covers every filter; the page param is deliberately ignored in this mode.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, dispatch])

  const hasMore = Boolean(pageInfo?.next)

  const loadMore = useCallback(async () => {
    if (inFlight.current || !hasMore || loading) return
    inFlight.current = true
    setLoadingMore(true)
    setFailed(false)
    try {
      await dispatch(loadMoreFeed({ ...params, page: nextPage.current }))
      nextPage.current += 1
    } catch {
      setFailed(true)
    } finally {
      inFlight.current = false
      setLoadingMore(false)
    }
  }, [dispatch, hasMore, loading, params])

  useEffect(() => {
    const el = sentinelRef.current
    if (!el || failed || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) loadMore()
      },
      { rootMargin: '400px 0px' }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [loadMore, failed, posts.length])

  if (loading || posts.length === 0) return null

  return (
    <div className='w-full py-6 flex flex-col items-center gap-3' aria-live='polite'>
      <div ref={sentinelRef} aria-hidden='true' className='h-px w-full' />

      {loadingMore && (
        <span className='inline-flex items-center gap-2 text-sm font-medium text-slate-500 dark:text-zinc-400'>
          <FiLoader className='w-4 h-4 animate-spin' />
          Loading more stories…
        </span>
      )}

      {failed && (
        <button
          type='button'
          onClick={loadMore}
          className='btn-anim inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 dark:text-zinc-200 neo-surface'
        >
          <FiRefreshCw className='w-4 h-4' />
          Couldn’t load more. Try again
        </button>
      )}

      {!hasMore && !loadingMore && !failed && (
        <p className='text-xs font-medium text-slate-400 dark:text-zinc-500'>
          You’re all caught up
        </p>
      )}
    </div>
  )
}

export default InfiniteLoader
