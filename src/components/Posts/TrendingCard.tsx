import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiTrendingUp, FiEye, FiHeart } from 'react-icons/fi'

import * as api from '../../api'
import { TRENDING_LIMIT } from '../../constants/limits'
import type { PostItem } from '../../types'
import { formatCount } from '../../utils/format'
import Skeleton from '../Skeletons/Skeleton'

const TRENDING_SKELETON_INDICES = [0, 1, 2, 3] as const

function TrendingCard() {
  const [posts, setPosts] = useState<PostItem[] | null>(null)

  useEffect(() => {
    let active = true
    api
      .getTrending(TRENDING_LIMIT)
      .then(({ data }) => active && setPosts(data.results))
      .catch(() => active && setPosts([]))
    return () => {
      active = false
    }
  }, [])

  if (posts && posts.length === 0) return null

  return (
    <section
      aria-labelledby='trending-heading'
      className='neo-surface rounded-2xl p-5 shadow-card space-y-3.5'
    >
      <h2
        id='trending-heading'
        className='text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-zinc-200 flex items-center gap-2'
      >
        <FiTrendingUp className='w-4 h-4 text-indigo-500' />
        <span>Trending</span>
      </h2>

      <ol className='space-y-1'>
        {posts === null
          ? TRENDING_SKELETON_INDICES.map((i) => (
              <li key={i} className='flex items-start gap-3 p-2'>
                <Skeleton className='h-6 w-6 rounded-lg shrink-0' />
                <div className='flex-1 space-y-2'>
                  <Skeleton className='h-3.5 w-full rounded' />
                  <Skeleton className='h-3 w-1/2 rounded' />
                </div>
              </li>
            ))
          : posts.map((post, index) => (
              <li key={post._id}>
                <Link
                  to={`/post/${post._id}`}
                  className='group flex items-start gap-3 p-2 rounded-xl hover:bg-slate-100/80 dark:hover:bg-zinc-800/60 transition-colors'
                >
                  <span className='w-6 h-6 rounded-lg bg-indigo-50 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-300 text-xs font-extrabold flex items-center justify-center shrink-0'>
                    {index + 1}
                  </span>
                  <div className='min-w-0 space-y-0.5'>
                    <p className='text-sm font-semibold leading-snug text-slate-800 dark:text-zinc-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2'>
                      {post.title}
                    </p>
                    <p className='text-[11px] text-slate-400 dark:text-zinc-500 flex items-center gap-2'>
                      <span className='truncate max-w-[8rem]'>{post.name}</span>
                      <span className='inline-flex items-center gap-0.5'>
                        <FiEye className='w-3 h-3' />
                        {formatCount(post.views)}
                      </span>
                      <span className='inline-flex items-center gap-0.5'>
                        <FiHeart className='w-3 h-3' />
                        {formatCount(post.likes?.length)}
                      </span>
                    </p>
                  </div>
                </Link>
              </li>
            ))}
      </ol>
    </section>
  )
}

export default TrendingCard
