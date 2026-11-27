import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

import { checkUserToken } from '../services/checkUserToken'
import { logUserOut } from '../slices/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

/**
 * Returns the signed-in user and a `guard(reason)` function. Call it before an
 * action that needs an account: it returns true when the action may proceed,
 * otherwise it explains why (sign in / session expired) and returns false.
 */
export function useAuthGuard() {
  const { user } = useAppSelector((state) => state.auth)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  const guard = useCallback(
    (reason = 'continue'): boolean => {
      if (!user) {
        toast.info(`Sign in to ${reason}`)
        navigate('/auth', { state: { from: location.pathname + location.search } })
        return false
      }
      if (!checkUserToken()) {
        toast.info('Session Expired!')
        dispatch(logUserOut())
        navigate('/auth', { state: { from: location.pathname + location.search } })
        return false
      }
      return true
    },
    [user, dispatch, navigate, location.pathname, location.search]
  )

  return { user, guard }
}
