import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { AuthUser, UserProfile } from '../types'

interface AuthState {
  user: AuthUser | null
}

function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem('user')
    return raw ? (JSON.parse(raw) as AuthUser) : null
  } catch {
    return null
  }
}

const initialState: AuthState = {
  user: getStoredUser(),
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser(state, action: PayloadAction<AuthUser>) {
      localStorage.setItem('user', JSON.stringify(action.payload))
      state.user = action.payload
    },
    /** Merges fresh profile fields (bookmarks, avatar, ...) keeping the token. */
    updateUser(state, action: PayloadAction<Partial<UserProfile>>) {
      if (!state.user) return
      state.user = {
        ...state.user,
        result: { ...state.user.result, ...action.payload },
      }
      localStorage.setItem('user', JSON.stringify(state.user))
    },
    logUserOut(state) {
      localStorage.removeItem('user')
      state.user = null
    },
  },
})

export const { setUser, updateUser, logUserOut } = authSlice.actions

export default authSlice.reducer
