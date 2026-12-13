import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Pagination from 'react-js-pagination'
import { FiHash, FiArrowLeft, FiBookOpen } from 'react-icons/fi'
import { BsChevronRight, BsChevronLeft } from 'react-icons/bs'

import * as api from '../api'
import PostGrid from '../components/Posts/PostGrid'
import { APP_NAME } from '../constants/app'
import {
  FEED_PAGE_SIZE,
  PAGINATION_RANGE_DISPLAYED,
  RELATED_TAGS_LIMIT,
} from '../constants/limits'
import { ROUTES } from '../constants/routes'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useRemoteFeed } from '../hooks/useRemoteFeed'
import type { TagCount } from '../types'
import { parsePageParam } from '../utils/feedParams'
import { scrollToTopSmooth } from '../utils/format'

function TagPage() {
  const { tag: rawTag = '' } = useParams<{ tag: string }>()
  const tag = decodeURIComponent(rawTag)
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const page = parsePageParam(searchParams.get('page'))

  const { posts, total, loading, error, update, remove } = useRemoteFeed({
    tags: [tag],
    page,
    limit: FEED_PAGE_SIZE,
  })

  const [related, setRelated] = useState<TagCount[]>([])
  useEffect(() => {
    let active = true
    api
      .getTags(tag)
      .then(({ data }) => active && setRelated(data.tags.slice(0, RELATED_TAGS_LIMIT)))
      .catch(() => active && setRelated([]))
    return () => {
      active = false
    }
  }, [tag])

  useDocumentMeta({
    title: `#${tag}`,
    description: `Stories tagged ${tag} on ${APP_NAME}.`,
  })

  return (
    <div className='space-y-8'>
      <section className='animate-fade-up relative overflow-hidden rounded-3xl neo-surface p-6 sm:p-8 shadow-card'>
        <div className='animate-drift absolute -top-24 -right-24 w-64 h-64 rounded-full bg-gradient-to-br from-indigo-500/20 via-violet-500/20 to-cyan-500/20 blur-3xl pointer-events-none' />
        <div className='relative space-y-4'>
          <Link
            to={ROUTES.POSTS}
            className='inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 dark:text-zinc-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors'
          >
            <FiArrowLeft className='w-4 h-4' />
            <span>All stories</span>
          </Link>

          <div className='flex items-center gap-4'>
            <div className='w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 via-violet-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25 shrink-0'>
              <FiHash className='w-7 h-7' />
            </div>
            <div className='min-w-0'>
              <h1 className='text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white break-words'>
                {tag}
              </h1>
              <p className='text-sm text-slate-500 dark:text-zinc-400'>
                {loading && total === 0
                  ? 'Loading stories…'
                  : `${total} ${total === 1 ? 'story' : 'stories'} tagged #${tag}`}
              </p>
            </div>
          </div>

          {related.length > 0 && (
            <div className='flex flex-wrap items-center gap-2 pt-1'>
              <span className='text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-zinc-400'>
                Related topics
              </span>
              {related.map((r) => (
                <Link
                  key={r.tag}
                  to={`/tag/${encodeURIComponent(r.tag)}`}
                  className='px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50/80 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-500/30 border border-indigo-200/70 dark:border-indigo-500/30 transition-colors'
                >
                  #{r.tag}
                  <span className='ml-1.5 text-indigo-400 dark:text-indigo-400/70'>{r.count}</span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <PostGrid
        posts={posts}
        loading={loading}
        error={error}
        onUpdate={update}
        onRemove={remove}
        empty={
          <div className='neo-surface rounded-3xl p-10 sm:p-14 text-center shadow-card flex flex-col items-center gap-4'>
            <div className='w-14 h-14 rounded-2xl bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400 flex items-center justify-center'>
              <FiBookOpen className='w-7 h-7' />
            </div>
            <h2 className='text-xl font-bold text-slate-900 dark:text-white'>
              No stories with this tag yet
            </h2>
            <Link
              to={ROUTES.POSTS}
              className='btn-anim btn-sheen inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold text-white bg-gradient-to-r from-indigo-600 to-violet-600'
            >
              Browse all stories
            </Link>
          </div>
        }
      />

      {!loading && total > FEED_PAGE_SIZE && (
        <nav aria-label='Pagination'>
          <Pagination
            activePage={page}
            itemsCountPerPage={FEED_PAGE_SIZE}
            totalItemsCount={total}
            pageRangeDisplayed={PAGINATION_RANGE_DISPLAYED}
            onChange={(n: number) => {
              navigate(`/tag/${encodeURIComponent(tag)}?page=${n}`)
              scrollToTopSmooth()
            }}
            prevPageText={<BsChevronLeft title='Previous Page' />}
            nextPageText={<BsChevronRight title='Next Page' />}
            hideFirstLastPages
          />
        </nav>
      )}
    </div>
  )
}

export default TagPage
