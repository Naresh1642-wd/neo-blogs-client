import { useCallback, useEffect, useState } from 'react'

import * as api from '../api'
import type { PostItem } from '../types'

interface RemoteFeedState {
  posts: PostItem[]
  total: number
  loading: boolean
  error: boolean
}

/**
 * Fetches a page of the public feed into local state. Used by pages that list
 * stories outside the main feed (author profile, tag page) so they do not
 * disturb the Redux feed the home page relies on.
 */
export function useRemoteFeed(request: api.FeedRequest, enabled = true) {
  const key = JSON.stringify(request)
  const [state, setState] = useState<RemoteFeedState>({
    posts: [],
    total: 0,
    loading: true,
    error: false,
  })

  useEffect(() => {
    if (!enabled) return
    let active = true
    setState((s) => ({ ...s, loading: true, error: false }))
    api
      .fetchFeed(JSON.parse(key) as api.FeedRequest)
      .then(({ data }) => {
        if (active) {
          setState({ posts: data.results, total: data.totalPosts, loading: false, error: false })
        }
      })
      .catch(() => {
        if (active) setState((s) => ({ ...s, posts: [], loading: false, error: true }))
      })
    return () => {
      active = false
    }
  }, [key, enabled])

  const update = useCallback((post: PostItem) => {
    setState((s) => ({
      ...s,
      posts: s.posts.map((p) => (p._id === post._id ? { ...p, ...post } : p)),
    }))
  }, [])

  const remove = useCallback((postId: string) => {
    setState((s) => ({
      ...s,
      posts: s.posts.filter((p) => p._id !== postId),
      total: Math.max(0, s.total - 1),
    }))
  }, [])

  return { ...state, update, remove }
}
