import { isExpired } from 'react-jwt'
import { STORAGE_KEYS } from '../constants/storage'
import type { AuthUser } from '../types'

export function checkUserToken(): boolean {
  const rawUser = localStorage.getItem(STORAGE_KEYS.USER)
  let token: string | null = null

  if (rawUser) {
    try {
      const parsed = JSON.parse(rawUser) as Partial<AuthUser>
      token = parsed.token ?? null
    } catch {
      token = null
    }
  }

  return Boolean(token && !isExpired(token))
}
