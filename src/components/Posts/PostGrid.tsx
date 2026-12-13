import type { ReactNode } from 'react'

import { POST_GRID_SKELETON_COUNT } from '../../constants/limits'
import type { PostItem } from '../../types'
import Post from './Post/Post'
import PostCardSkeleton from '../Skeletons/PostCardSkeleton'

interface PostGridProps {
  posts: PostItem[]
  loading: boolean
  error?: boolean
  empty: ReactNode
  onUpdate?: (post: PostItem) => void
  onRemove?: (postId: string) => void
  onBookmarkToggled?: (postId: string, saved: boolean) => void
}

function PostGrid({
  posts,
  loading,
  error,
  empty,
  onUpdate,
  onRemove,
  onBookmarkToggled,
}: PostGridProps) {
  if (loading) {
    return (
      <div
        role='status'
        aria-busy='true'
        aria-label='Loading stories'
        className='grid grid-cols-1 sm:grid-cols-2 gap-6'
      >
        <span className='sr-only'>Loading stories...</span>
        {[...Array(POST_GRID_SKELETON_COUNT)].map((_, i) => (
          <PostCardSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className='neo-surface rounded-3xl p-10 text-center shadow-card text-sm text-slate-500 dark:text-zinc-400'>
        Stories could not be loaded. Please check your connection and try again.
      </div>
    )
  }

  if (posts.length === 0) return <>{empty}</>

  return (
    <div className='grid grid-cols-1 sm:grid-cols-2 gap-6'>
      {posts.map((post, index) => (
        <Post
          key={post._id}
          post={post}
          index={index}
          onChange={onUpdate}
          onDeleted={onRemove}
          onBookmarkToggled={onBookmarkToggled}
        />
      ))}
    </div>
  )
}

export default PostGrid
