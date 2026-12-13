import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import { STORAGE_KEYS } from '../constants/storage'
import type { AuthUser, UserProfile } from '../types'

interface AuthState {
  user: AuthUser | null
}

function getStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER)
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
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(action.payload))
      state.user = action.payload
    },
    updateUser(state, action: PayloadAction<Partial<UserProfile>>) {
      if (!state.user) return
      state.user = {
        ...state.user,
        result: { ...state.user.result, ...action.payload },
      }
      localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(state.user))
    },
    logUserOut(state) {
      localStorage.removeItem(STORAGE_KEYS.USER)
      state.user = null
    },
  },
})

export const { setUser, updateUser, logUserOut } = authSlice.actions

export default authSlice.reducer
