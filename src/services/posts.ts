import * as api from '../api'
import {
  setPosts,
  addNewPost,
  setUpdatePost,
  setDeletedPost,
  setPageInfo,
} from '../slices/postsSlice'
import { setLoading } from '../slices/loaderSlice'
import type { AppDispatch } from '../store'
import type {
  NewPostPayload,
  PageInfo,
  PostItem,
  SearchQuery,
} from '../types'

export function getPosts(pageNumber = 1) {
  return async (dispatch: AppDispatch): Promise<void> => {
    dispatch(setLoading(true))
    try {
      const { data } = await api.fetchPosts(pageNumber)
      dispatch(setPosts(data.results))
      const pageInfo: PageInfo = {
        totalPosts: data.totalPosts,
        allTags: data.allTags || [],
      }
      if (data.next) {
        pageInfo.next = data.next
      }
      if (data.previous) {
        pageInfo.previous = data.previous
      }
      dispatch(setPageInfo(pageInfo))
      dispatch(setLoading(false))
    } catch (error) {
      dispatch(setLoading(false))
    }
  }
}

export function createPost(newPost: NewPostPayload) {
  return async (dispatch: AppDispatch): Promise<PostItem> => {
    const { data } = await api.createPost(newPost)
    dispatch(addNewPost(data))
    return data
  }
}

export function getPostsBySearch(searchQuery: SearchQuery, page: number) {
  return async (dispatch: AppDispatch): Promise<void> => {
    dispatch(setLoading(true))
    try {
      const { data } = await api.getPostsBySearch(searchQuery, page)
      dispatch(setPosts(data.results))
      const pageInfo: PageInfo = {
        totalPosts: data.totalPosts,
        allTags: data.allTags || [],
      }
      if (data.next) {
        pageInfo.next = data.next
      }
      if (data.previous) {
        pageInfo.previous = data.previous
      }
      dispatch(setPageInfo(pageInfo))
      dispatch(setLoading(false))
    } catch (error) {
      dispatch(setLoading(false))
    }
  }
}

export function updatePost(updatedPost: Partial<PostItem>, id: string) {
  return async (dispatch: AppDispatch): Promise<PostItem | null> => {
    try {
      const { data } = await api.updatePost(updatedPost, id)
      dispatch(setUpdatePost(data))
      return data
    } catch (error) {
      return null
    }
  }
}

export function deletePost(id: string) {
  return async (dispatch: AppDispatch): Promise<void> => {
    try {
      api.deletePost(id)
      dispatch(setDeletedPost(id))
    } catch (error) {
      // handled silently if post already removed
    }
  }
}
