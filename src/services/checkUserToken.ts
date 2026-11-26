import { isExpired } from 'react-jwt'
import type { AuthUser } from '../types'

export function checkUserToken(): boolean {
  const rawUser = localStorage.getItem('user')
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
