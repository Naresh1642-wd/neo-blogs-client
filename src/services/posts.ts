import * as api from '../api'
import { FEED_PAGE_SIZE } from '../constants/limits'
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

export { FEED_PAGE_SIZE }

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

let latestRequest = 0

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

export function toggleLike(id: string) {
  return async (dispatch: AppDispatch): Promise<PostItem> => {
    const { data } = await api.toggleLike(id)
    dispatch(setUpdatePost(data))
    return data
  }
}
