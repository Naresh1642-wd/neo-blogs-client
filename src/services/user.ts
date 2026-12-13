import { toast } from 'react-toastify'
import * as api from '../api'
import { STORY_MESSAGES } from '../constants/messages'
import { logUserOut, updateUser } from '../slices/authSlice'
import type { AppDispatch } from '../store'
import { getApiError } from '../utils/apiError'
import { isUnauthorized } from './auth'

export function refreshMe() {
  return async (dispatch: AppDispatch): Promise<void> => {
    try {
      const { data } = await api.getMe()
      dispatch(updateUser(data.result))
    } catch (error) {
      if (isUnauthorized(error)) dispatch(logUserOut())
    }
  }
}

export function toggleBookmark(postId: string) {
  return async (dispatch: AppDispatch): Promise<boolean | null> => {
    try {
      const { data } = await api.toggleBookmark(postId)
      dispatch(updateUser({ bookmarks: data.bookmarks }))
      return data.saved
    } catch (error) {
      toast.error(getApiError(error, STORY_MESSAGES.BOOKMARK_FAILED))
      return null
    }
  }
}

export function toggleFollow(authorId: string) {
  return async (
    dispatch: AppDispatch
  ): Promise<{ isFollowing: boolean; followersCount: number } | null> => {
    try {
      const { data } = await api.toggleFollow(authorId)
      dispatch(updateUser({ following: data.following }))
      return { isFollowing: data.isFollowing, followersCount: data.followersCount }
    } catch (error) {
      toast.error(getApiError(error, STORY_MESSAGES.FOLLOW_FAILED))
      return null
    }
  }
}
