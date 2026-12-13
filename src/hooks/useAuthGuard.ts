import { useCallback } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'

import { AUTH_MESSAGES } from '../constants/messages'
import { ROUTES } from '../constants/routes'
import { checkUserToken } from '../services/checkUserToken'
import { logUserOut } from '../slices/authSlice'
import { useAppDispatch, useAppSelector } from '../store/hooks'

export function useAuthGuard() {
  const { user } = useAppSelector((state) => state.auth)
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const location = useLocation()

  const guard = useCallback(
    (reason = 'continue'): boolean => {
      if (!user) {
        toast.info(`Sign in to ${reason}`)
        navigate(ROUTES.AUTH, { state: { from: location.pathname + location.search } })
        return false
      }
      if (!checkUserToken()) {
        toast.info(AUTH_MESSAGES.SESSION_EXPIRED)
        dispatch(logUserOut())
        navigate(ROUTES.AUTH, { state: { from: location.pathname + location.search } })
        return false
      }
      return true
    },
    [user, dispatch, navigate, location.pathname, location.search]
  )

  return { user, guard }
}
