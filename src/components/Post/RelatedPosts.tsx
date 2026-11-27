import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiClock, FiCompass } from 'react-icons/fi'

import * as api from '../../api'
import type { PostItem } from '../../types'
import { estimateReadTime } from '../../utils/format'
import ImageWithSkeleton from '../Skeletons/ImageWithSkeleton'
import Skeleton from '../Skeletons/Skeleton'

function RelatedPosts({ postId }: { postId: string }) {
  const [posts, setPosts] = useState<PostItem[] | null>(null)

  useEffect(() => {
    let active = true
    setPosts(null)
    api
      .getRelated(postId)
      .then(({ data }) => active && setPosts(data.results))
      .catch(() => active && setPosts([]))
    return () => {
      active = false
    }
  }, [postId])

  if (posts && posts.length === 0) return null

  return (
    <section aria-labelledby='related-heading' className='space-y-4'>
      <h2
        id='related-heading'
        className='text-lg sm:text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2.5'
      >
        <FiCompass className='w-5 h-5 text-indigo-500' />
        <span>More like this</span>
      </h2>

      <div className='stagger grid grid-cols-1 sm:grid-cols-3 gap-4'>
        {posts === null
          ? [0, 1, 2].map((i) => (
              <div key={i} className='neo-surface rounded-2xl overflow-hidden'>
                <Skeleton className='h-28 w-full rounded-none' />
                <div className='p-4 space-y-2'>
                  <Skeleton className='h-4 w-11/12 rounded' />
                  <Skeleton className='h-3 w-1/2 rounded' />
                </div>
              </div>
            ))
          : posts.map((post, i) => (
              <Link
                key={post._id}
                to={`/post/${post._id}`}
                style={{ ['--i' as string]: i }}
                className='group neo-surface rounded-2xl overflow-hidden shadow-card hover:shadow-card-hover hover:-translate-y-1 transition-[transform,box-shadow] duration-300 flex flex-col'
              >
                <div className='h-28 bg-slate-100 dark:bg-zinc-900 overflow-hidden'>
                  {post.selectedFile ? (
                    <ImageWithSkeleton
                      alt=''
                      loading='lazy'
                      src={post.selectedFile}
                      className='w-full h-full object-cover group-hover:scale-105 transition-transform duration-500'
                    />
                  ) : (
                    <div className='w-full h-full bg-gradient-to-br from-indigo-500/20 via-violet-500/20 to-cyan-500/25 flex items-center justify-center text-sm font-extrabold text-indigo-600/70 dark:text-indigo-300/70'>
                      Neo Blogs
                    </div>
                  )}
                </div>
                <div className='p-4 space-y-1.5'>
                  <h3 className='font-bold text-sm leading-snug text-slate-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2'>
                    {post.title}
                  </h3>
                  <p className='text-xs text-slate-500 dark:text-zinc-400 flex items-center gap-1.5'>
                    <span className='truncate'>{post.name}</span>
                    <span>•</span>
                    <span className='inline-flex items-center gap-1 shrink-0'>
                      <FiClock className='w-3 h-3' />
                      {estimateReadTime(post.message)}
                    </span>
                  </p>
                </div>
              </Link>
            ))}
      </div>
    </section>
  )
}

export default RelatedPosts
