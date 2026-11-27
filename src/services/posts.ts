import * as api from '../api'
import {
  setPosts,
  appendPosts,
  addNewPost,
  setUpdatePost,
  setDeletedPost,
  setPageInfo,
} from '../slices/postsSlice'
import { setLoading } from '../slices/loaderSlice'
import type { AppDispatch } from '../store'
import type {
  FeedParams,
  NewPostPayload,
  PageInfo,
  PaginatedPostsResponse,
  PostItem,
  UpdatePostPayload,
} from '../types'

export const FEED_PAGE_SIZE = 6

function toRequest(params: FeedParams): api.FeedRequest {
  return {
    page: params.page,
    limit: FEED_PAGE_SIZE,
    q: params.title,
    tags: params.tags,
    sort: params.sort,
    range: params.range,
    feed: params.feed,
    author: params.author,
  }
}

function toPageInfo(data: PaginatedPostsResponse): PageInfo {
  const info: PageInfo = {
    totalPosts: data.totalPosts,
    allTags: data.allTags || [],
  }
  if (data.next) info.next = data.next
  if (data.previous) info.previous = data.previous
  return info
}

// Responses can arrive out of order when filters change quickly; only the
// newest request is allowed to touch the store.
let latestRequest = 0

/** Replaces the visible posts with page `params.page` of the feed. */
export function loadFeed(params: FeedParams) {
  return async (dispatch: AppDispatch): Promise<void> => {
    const requestId = ++latestRequest
    dispatch(setLoading(true))
    try {
      const { data } = await api.fetchFeed(toRequest(params))
      if (requestId !== latestRequest) return
      dispatch(setPosts(data.results))
      dispatch(setPageInfo(toPageInfo(data)))
    } catch {
      if (requestId !== latestRequest) return
      dispatch(setPosts([]))
      dispatch(setPageInfo(null))
    } finally {
      if (requestId === latestRequest) dispatch(setLoading(false))
    }
  }
}

/** Infinite scroll: appends a page without showing the full-page skeleton. */
export function loadMoreFeed(params: FeedParams) {
  return async (dispatch: AppDispatch): Promise<void> => {
    const requestId = latestRequest
    const { data } = await api.fetchFeed(toRequest(params))
    if (requestId !== latestRequest) return
    dispatch(appendPosts(data.results))
    dispatch(setPageInfo(toPageInfo(data)))
  }
}

export function createPost(newPost: NewPostPayload) {
  return async (dispatch: AppDispatch): Promise<PostItem> => {
    const { data } = await api.createPost(newPost)
    dispatch(addNewPost(data))
    return data
  }
}

/** Throws on failure so callers can show the server's message. */
export function updatePost(updatedPost: UpdatePostPayload, id: string) {
  return async (dispatch: AppDispatch): Promise<PostItem> => {
    const { data } = await api.updatePost(updatedPost, id)
    dispatch(setUpdatePost(data))
    return data
  }
}

export function deletePost(id: string) {
  return async (dispatch: AppDispatch): Promise<void> => {
    await api.deletePost(id)
    dispatch(setDeletedPost(id))
  }
}

/** Server-side toggle, so concurrent likes from different people never clobber each other. */
export function toggleLike(id: string) {
  return async (dispatch: AppDispatch): Promise<PostItem> => {
    const { data } = await api.toggleLike(id)
    dispatch(setUpdatePost(data))
    return data
  }
}
