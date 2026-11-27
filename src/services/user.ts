import { toast } from 'react-toastify'
import * as api from '../api'
import { logUserOut, updateUser } from '../slices/authSlice'
import type { AppDispatch } from '../store'
import { getApiError } from '../utils/apiError'
import { isUnauthorized } from './auth'

/** Pulls the latest profile (bookmarks, following, verified flag) from the server. */
export function refreshMe() {
  return async (dispatch: AppDispatch): Promise<void> => {
    try {
      const { data } = await api.getMe()
      dispatch(updateUser(data.result))
    } catch (error) {
      // An expired or revoked token means the stored session is no longer valid.
      if (isUnauthorized(error)) dispatch(logUserOut())
    }
  }
}

/** Returns the new saved state, or null on failure (a toast explains why). */
export function toggleBookmark(postId: string) {
  return async (dispatch: AppDispatch): Promise<boolean | null> => {
    try {
      const { data } = await api.toggleBookmark(postId)
      dispatch(updateUser({ bookmarks: data.bookmarks }))
      return data.saved
    } catch (error) {
      toast.error(getApiError(error, 'Could not update your saved stories'))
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
      toast.error(getApiError(error, 'Could not update follow'))
      return null
    }
  }
}
